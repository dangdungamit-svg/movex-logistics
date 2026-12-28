// Tells the booking form which times are already taken in each area.
// Only start and end times are sent, never names, addresses or anything else about a job.
import { getAreaBusy, type AreaBusy } from '../_shared/availability.ts';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json', 'Cache-Control': 'no-store',
};
let last: { at: number; busy: AreaBusy } | null = null;

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'POST') return new Response('{}', { status: 405, headers });
  try {
    if (!last || Date.now() - last.at > 20_000) last = { busy: await getAreaBusy(), at: Date.now() };
    return new Response(JSON.stringify({ busy: last.busy }), { headers });
  } catch (error) {
    console.error('Free times failed.', error instanceof Error ? error.message : 'unknown error');
    return new Response('{}', { headers }); // the form then shows every time as open
  }
});
