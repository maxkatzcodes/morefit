import { supabase } from './supabase';

interface GenerationJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result_url: string | null;
  error: string | null;
}

/**
 * Submit a transformation generation job.
 * Calls the Supabase edge function which kicks off AI generation.
 */
export async function submitGeneration(params: {
  photoPath: string;
  gender: string;
  goal: string;
  timeline: string;
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke('generate', {
    body: params,
  });

  if (error) {
    // Try to extract the real error from the response
    const detail = data?.error ?? error.message;
    console.error('[Generation] Submit error detail:', detail);
    throw new Error(`Generation submit failed: ${detail}`);
  }

  if (!data?.jobId) {
    console.error('[Generation] No jobId in response:', data);
    throw new Error('Generation response missing jobId');
  }

  return data.jobId as string;
}

/**
 * Poll for job completion.
 * Returns the result image URL when done.
 */
export async function pollGeneration(
  jobId: string,
  options?: { intervalMs?: number; timeoutMs?: number },
): Promise<string> {
  const interval = options?.intervalMs ?? 2000;
  const timeout = options?.timeoutMs ?? 120_000;
  const start = Date.now();

  while (Date.now() - start < timeout) {
    const { data, error } = await supabase
      .from('generation_jobs')
      .select('status, result_url, error')
      .eq('id', jobId)
      .single();

    if (error) throw new Error(`Poll failed: ${error.message}`);

    const job = data as GenerationJob;

    if (job.status === 'completed' && job.result_url) {
      return job.result_url;
    }

    if (job.status === 'failed') {
      throw new Error(job.error ?? 'Generation failed');
    }

    await new Promise((resolve) => setTimeout(resolve, interval));
  }

  throw new Error('Generation timed out');
}

/**
 * Stub for MVP: simulates generation without hitting a real API.
 * Returns the original photo URI after a fake delay.
 */
export async function submitGenerationStub(photoUri: string): Promise<string> {
  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 6000));
  // Return the original photo as the "result"
  return photoUri;
}
