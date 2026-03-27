// Supabase Edge Function: nanobanna-webhook
// Reserved for future use. The current Gemini integration is synchronous,
// so this webhook is not called. If you switch to an async provider
// (e.g., fal.ai queue), this handler will process completion callbacks.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  return new Response(
    JSON.stringify({ message: 'Webhook endpoint reserved. Not currently in use.' }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});
