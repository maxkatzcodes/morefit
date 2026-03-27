// Supabase Edge Function: generate
// Receives a generation request, calls Google Gemini 2.0 Flash for
// identity-preserving body transformation, stores result in Supabase Storage.
// Synchronous — no webhook needed.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Base64 string to Uint8Array (works in Deno edge runtime)
function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const GEMINI_MODEL = 'gemini-2.5-flash-image';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

function buildPrompt(params: {
  gender: string;
  goal: string;
  timeline: string;
}): string {
  const { gender, goal, timeline } = params;

  const timelineWeeks: Record<string, number> = {
    '4w': 4, '8w': 8, '12w': 12, '6m': 26,
  };
  const weeks = timelineWeeks[timeline] ?? 12;

  const goalDescriptions: Record<string, string> = {
    lose_fat: `Dramatically reduce overall body fat — the body should look visibly lean and defined.
The abdominal area should be significantly leaner with clear muscle definition visible underneath.
The face should be noticeably leaner with a sharp, chiseled jawline and defined cheekbones.
Arms should look toned and sculpted with visible definition.
Love handles and any excess midsection fat should be visibly reduced.
The overall silhouette should appear much more streamlined and athletic.`,
    build_muscle: `Add significant, clearly visible muscle mass throughout the entire body.
Arms should appear substantially more muscular with prominent bicep peaks and tricep definition.
Chest should be visibly broader, fuller, and more defined with clear pec separation.
Shoulders should be noticeably wider, rounder, and more capped — creating a V-taper.
Traps should be more visible and developed.
Legs should show clear quadricep sweep, defined calves, and overall more mass.
The overall frame should appear significantly bigger and more imposing.`,
    get_toned: `Reduce body fat while revealing athletic muscle definition underneath.
The physique should look fit, lean, and athletic — like someone who trains regularly.
Abdominal area should show visible definition and the outline of abs.
Arms should appear sculpted with visible muscle separation.
Shoulders should be more rounded and defined.
The overall body should look tighter, more compact, and more athletic.
Face should appear leaner with a more defined jawline.`,
    transformation: `Dramatically reduce body fat while adding clearly visible muscle mass.
The overall physique should look strikingly improved — an obvious before/after difference.
Abdominal area should be dramatically leaner with visible ab definition.
Arms, chest, and shoulders should show significant muscle definition and size.
Face should appear notably leaner with a strong, defined jawline and cheekbones.
The V-taper (wide shoulders to narrow waist) should be clearly enhanced.
Love handles should be significantly reduced.
The overall silhouette should look like a completely different level of fitness.`,
  };

  const modifications = goalDescriptions[goal] ?? goalDescriptions.transformation;

  const genderSpecific = gender === 'male'
    ? `\nFor this male subject: emphasize broader shoulders, a more V-tapered torso, more muscular arms, and a more defined jawline.`
    : gender === 'female'
    ? `\nFor this female subject: emphasize a more toned and sculpted physique while maintaining feminine proportions. Show clear definition in arms, abs, and legs.`
    : '';

  return `You are an image editor for a fitness motivation app. Users upload a photo of themselves and want to see a realistic preview of what they could look like after ${weeks} weeks of consistent training and nutrition. Edit this photo to show their fitness progress.

KEEP EXACTLY THE SAME:
- The person's face, identity, skin tone, and all facial features
- Hair, facial hair, tattoos, scars, birthmarks
- Clothing and accessories
- Background, setting, lighting, camera angle

SHOW FITNESS PROGRESS (edit the body only):
${modifications}
${genderSpecific}
This preview represents ${weeks} weeks of consistent gym training and clean eating. The improvement should be clearly visible.

OUTPUT REQUIREMENTS:
- Output a single edited photograph
- The result must look like a real, natural photograph
- Maintain realistic body proportions and natural skin texture
- No visual artifacts, warping, or distortion`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { photoPath, gender, goal, timeline } = await req.json();

    if (!photoPath || !gender || !goal || !timeline) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: photoPath, gender, goal, timeline' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Create job record immediately so client can start polling
    const { data: job, error: insertError } = await supabase
      .from('generation_jobs')
      .insert({
        photo_path: photoPath,
        gender,
        goal,
        timeline,
        status: 'processing',
      })
      .select('id')
      .single();

    if (insertError || !job) {
      throw new Error(`Failed to create job: ${insertError?.message}`);
    }

    // Download the photo from Supabase Storage to send to Gemini
    const { data: photoData, error: downloadError } = await supabase.storage
      .from('photos')
      .download(photoPath);

    if (downloadError || !photoData) {
      throw new Error(`Failed to download photo: ${downloadError?.message}`);
    }

    // Convert photo to base64 for Gemini API
    const photoBuffer = await photoData.arrayBuffer();
    const photoBase64 = btoa(
      new Uint8Array(photoBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''),
    );

    // Determine MIME type
    const mimeType = photoPath.endsWith('.png') ? 'image/png' : 'image/jpeg';

    // Build prompt
    const prompt = buildPrompt({ gender, goal, timeline });

    // Call Gemini with retry logic (up to 3 attempts)
    const MAX_ATTEMPTS = 3;
    let resultImageBase64: string | null = null;
    let resultMimeType = 'image/jpeg';

    const geminiBody = JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType,
                data: photoBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        temperature: 0.6,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    });

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      console.log(`Gemini attempt ${attempt}/${MAX_ATTEMPTS} for job ${job.id}`);

      const geminiResponse = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: geminiBody,
      });

      if (!geminiResponse.ok) {
        const errBody = await geminiResponse.text();
        console.error(`Gemini API error (attempt ${attempt}):`, geminiResponse.status, errBody);
        // On 429 (rate limit) or 5xx, retry; on 4xx (except 429), fail immediately
        if (geminiResponse.status !== 429 && geminiResponse.status < 500 && attempt < MAX_ATTEMPTS) {
          await supabase
            .from('generation_jobs')
            .update({ status: 'failed', error: `Gemini API error: ${geminiResponse.status}` })
            .eq('id', job.id);
          throw new Error(`Gemini API failed (${geminiResponse.status}): ${errBody}`);
        }
        if (attempt === MAX_ATTEMPTS) {
          await supabase
            .from('generation_jobs')
            .update({ status: 'failed', error: `Gemini API error after ${MAX_ATTEMPTS} attempts: ${geminiResponse.status}` })
            .eq('id', job.id);
          throw new Error(`Gemini API failed after ${MAX_ATTEMPTS} attempts (${geminiResponse.status}): ${errBody}`);
        }
        // Wait before retrying
        await new Promise((r) => setTimeout(r, 2000 * attempt));
        continue;
      }

      const geminiResult = await geminiResponse.json();

      // Log any text response from Gemini (helps debug refusals)
      for (const candidate of geminiResult.candidates ?? []) {
        for (const part of candidate.content?.parts ?? []) {
          if (part.text) {
            console.log(`Gemini text response (attempt ${attempt}):`, part.text);
          }
        }
      }

      // Extract the generated image
      for (const candidate of geminiResult.candidates ?? []) {
        for (const part of candidate.content?.parts ?? []) {
          if (part.inlineData?.data) {
            resultImageBase64 = part.inlineData.data;
            resultMimeType = part.inlineData.mimeType ?? 'image/jpeg';
            break;
          }
        }
        if (resultImageBase64) break;
      }

      if (resultImageBase64) break;

      console.warn(`No image in Gemini response (attempt ${attempt}/${MAX_ATTEMPTS})`);
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }

    if (!resultImageBase64) {
      console.error('No image after all retries for job:', job.id);
      await supabase
        .from('generation_jobs')
        .update({ status: 'failed', error: `No image returned from Gemini after ${MAX_ATTEMPTS} attempts` })
        .eq('id', job.id);
      throw new Error(`No image from Gemini after ${MAX_ATTEMPTS} attempts`);
    }

    // Upload the result image to Supabase Storage
    const ext = resultMimeType.includes('png') ? 'png' : 'jpg';
    const resultPath = `results/${job.id}.${ext}`;
    const resultBytes = base64ToBytes(resultImageBase64);

    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(resultPath, resultBytes, {
        contentType: resultMimeType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Result upload error:', uploadError);
      await supabase
        .from('generation_jobs')
        .update({ status: 'failed', error: `Upload failed: ${uploadError.message}` })
        .eq('id', job.id);
      throw new Error(`Result upload failed: ${uploadError.message}`);
    }

    // Get a signed URL for the result (valid 24h)
    const { data: signedUrl } = await supabase.storage
      .from('photos')
      .createSignedUrl(resultPath, 86400);

    const resultUrl = signedUrl?.signedUrl ?? '';

    // Mark job as completed
    await supabase
      .from('generation_jobs')
      .update({
        status: 'completed',
        result_url: resultUrl,
      })
      .eq('id', job.id);

    console.log('Generation completed:', job.id);

    return new Response(
      JSON.stringify({ jobId: job.id, status: 'completed', resultUrl }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('Generate error:', err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
