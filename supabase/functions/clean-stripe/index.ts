// Stripe payments of clean.movexlogistics.fi. The moving site has its own stripe-webhook, which this never touches.
//   GET                      → { ready }: can customers pay online right now?
//   POST { session_id }      → { paid }: asked by the page when Stripe sends the customer back
//   POST <Stripe event>      → webhook
// Deploy without JWT check, because Stripe sends none. Nothing in a request is trusted: the payment is always read again from Stripe with our own key.
const OWNER_EMAIL = 'dangdung.amit@gmail.com';
const cors = {
  'Access-Control-Allow-Origin': 'https://clean.movexlogistics.fi',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const SESSION = /^cs_(live|test)_[A-Za-z0-9]{10,200}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const stripeKey = () => Deno.env.get('CLEAN_STRIPE_KEY')?.trim() ?? '';
const stripe = (path: string) => fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${stripeKey()}` }, signal: AbortSignal.timeout(8_000) });

let ready: { ok: boolean; at: number } | null = null;
async function isReady() {
  if (!/^(rk|sk)_live_/.test(stripeKey())) return false;
  if (!ready || Date.now() - ready.at > (ready.ok ? 600_000 : 15_000)) {
    ready = { ok: await stripe('checkout/sessions?limit=1').then((r) => r.ok, () => false), at: Date.now() };
  }
  return ready.ok;
}

async function patch(id: string, values: Record<string, unknown>) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/cleaning_requests?id=eq.${id}`, {
    method: 'PATCH', body: JSON.stringify(values), signal: AbortSignal.timeout(8_000),
    headers: { apikey: key!, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
  });
  if (!r.ok) throw new Error(`database ${r.status}`);
  return ((await r.json()) as Record<string, unknown>[])[0] ?? null;
}

// Returns true only for a cleaning payment that Stripe itself says is paid. Throws when something must be tried again.
async function settle(sessionId: string): Promise<boolean> {
  const r = await stripe(`checkout/sessions/${sessionId}`);
  if (r.status === 404) return false;
  if (!r.ok) throw new Error(`stripe ${r.status}`);
  const s = await r.json();
  const id = s.metadata?.cleaning_id;
  if (s.payment_status !== 'paid' || typeof id !== 'string' || !UUID.test(id)) return false;
  const row = await patch(id, { payment_status: 'paid', paid_cents: s.amount_total, stripe_session_id: s.id, paid_at: new Date((s.created ?? Date.now() / 1000) * 1000).toISOString() });
  if (!row) return true;
  if (!row.paid_email_sent) {
    const sum = `€${(Number(s.amount_total) / 100).toFixed(2)}`;
    const mail = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')?.trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: Deno.env.get('RESEND_FROM_EMAIL')?.trim() || 'MoveX Website <onboarding@resend.dev>', to: [OWNER_EMAIL],
        subject: `SIIVOUS – PAID ${sum}: ${String(row.name ?? '').replace(/[\r\n]+/g, ' ')}`,
        text: Object.entries({
          Paid: `${sum} online with Stripe`, Name: row.name, Phone: row.phone, Email: row.email ?? '-', Service: row.service, City: row.city, Size: row.size,
          Hours: row.hours ?? 'fixed price', Address: row.address ?? '-', 'Preferred date': row.preferred_date ?? '-', Message: row.message ?? '-',
          Next: 'Confirm the time with the customer and add it to the calendar.',
        }).map(([k, v]) => `${k}: ${v}`).join('\n'),
      }),
    });
    if (!mail.ok) throw new Error(`email ${mail.status}`);
    await patch(id, { paid_email_sent: true });
  }
  return true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method === 'GET') return json({ ready: await isReady() });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let b: { session_id?: unknown; type?: unknown; data?: { object?: { id?: unknown; metadata?: Record<string, unknown> } } } | null;
  try {
    const raw = await req.text();
    if (raw.length > 200_000) return json({ error: 'size' }, 413);
    b = JSON.parse(raw);
  } catch {
    return json({ error: 'json' }, 400);
  }
  const page = b?.session_id !== undefined;
  const id = page ? b?.session_id : b?.data?.object?.id;
  if (!page) {
    // Stripe sends every payment of the account here, the moving ones too. Those are answered and left alone.
    if (b?.type !== 'checkout.session.completed' && b?.type !== 'checkout.session.async_payment_succeeded') return json({ ignored: true });
    if (!b?.data?.object?.metadata?.cleaning_id) return json({ ignored: true });
  }
  if (typeof id !== 'string' || !SESSION.test(id)) return json({ error: 'id' }, 400);
  if (!stripeKey()) return json({ error: 'not ready' }, 503);
  try {
    return json({ paid: await settle(id) });
  } catch (e) {
    console.error('Payment check failed.', e instanceof Error ? e.message : 'unknown');
    return json({ error: 'try again' }, 500);
  }
});
