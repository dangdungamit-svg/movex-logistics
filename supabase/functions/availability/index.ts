// Tells the booking form which times are already taken. Returns times only.
import { getBusy } from '../_shared/availability.ts';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  try {
    return new Response(JSON.stringify({ ok: true, busy: await getBusy() }), { headers });
  } catch (error) {
    console.error('Availability failed.', error instanceof Error ? error.message : 'unknown error');
    return new Response(JSON.stringify({ ok: false }), { headers });
  }
});
