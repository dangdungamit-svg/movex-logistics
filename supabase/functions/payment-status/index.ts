// Tells the website whether one booking has really been paid.
// The answer comes from payment_status, which only the signed stripe-webhook can set to "paid".
// Returns the status only, never customer details. The id is a random UUID known to that customer's browser.

interface DenoRuntime {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
}

const runtime = (globalThis as typeof globalThis & { Deno?: DenoRuntime }).Deno;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: Record<string, boolean>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

runtime?.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ paid: false }, 405);

  let id: unknown;
  try {
    id = ((await request.json()) as { id?: unknown } | null)?.id;
  } catch {
    return json({ paid: false }, 400);
  }
  if (typeof id !== 'string' || !UUID_RE.test(id)) return json({ paid: false }, 400);

  const url = runtime?.env.get('SUPABASE_URL');
  const key = runtime?.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return json({ paid: false }, 500);
  try {
    const response = await fetch(`${url}/rest/v1/quote_requests?id=eq.${id}&select=payment_status`, {
      headers: { apikey: key, Authorization: 'Bearer ' + key },
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const rows = (await response.json()) as { payment_status?: string }[];
    return json({ paid: rows[0]?.payment_status === 'paid' });
  } catch (error) {
    console.error('Payment status check failed.', error instanceof Error ? error.message : 'unknown error');
    return json({ paid: false }, 500);
  }
});
