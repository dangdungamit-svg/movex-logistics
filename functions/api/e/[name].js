// Receives the counts sent by src/lib/analytics.ts. Stores nothing: the numbers are read from Cloudflare's own request statistics.
export function onRequest() {
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
