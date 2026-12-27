// Quote requests, bookings and online payments from clean.movexlogistics.fi: saves the request, emails the owner
// and, when the customer pays now, opens a Stripe Checkout page. The price is always worked out here, never taken from the browser.
// Separate from submit-quote on purpose, so the moving bookings are never affected.
const OWNER_EMAIL = 'dangdung.amit@gmail.com';
const ORIGIN = 'https://clean.movexlogistics.fi';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const no = (status: number) => reply({ success: false }, status);

const services: Record<string, string> = { home: 'Kotisiivous (home)', moveout: 'Muuttosiivous (move-out)', deep: 'Tehosiivous (deep)', office: 'Toimistosiivous (office)' };
const names: Record<string, Record<string, string>> = {
  fi: { home: 'Kotisiivous', moveout: 'Muuttosiivous', deep: 'Tehosiivous', office: 'Toimistosiivous' },
  en: { home: 'Home cleaning', moveout: 'Move-out cleaning', deep: 'Deep cleaning', office: 'Office cleaning' },
};
const cities = new Set(['Tampere', 'Helsinki', 'Espoo', 'Vantaa', 'Other']);
const frequencies: Record<string, string> = { once: 'Once', weekly: 'Every week', biweekly: 'Every 2 weeks', monthly: 'Every 4 weeks' };
const extraNames: Record<string, string> = { oven: 'Oven inside', fridge: 'Fridge inside', sauna: 'Sauna', balcony: 'Balcony', windows: 'Windows (price in quote)' };

// Same numbers as extra.mjs, which draws the website. `node check-prices.mjs` compares them.
/* prices:start */
const RATE = { regular: 35, once: 40 };
const BANDS = ['0–20 m²', '21–30 m²', '31–40 m²', '41–50 m²', '51–60 m²', '61–70 m²', '71–80 m²', '81–100 m²', '101–120 m²', '120+ m²'];
const FIXED: Record<string, (number | null)[]> = {
  regular: [60, 60, 65, 75, 80, 90, 95, 120, 140, null],
  once: [75, 75, 85, 95, 100, 105, 115, 145, 170, null],
  moveout: [100, 120, 150, 170, 200, 220, 250, 300, 350, null],
  deep: [100, 120, 150, 170, 200, 220, 250, 300, 350, null],
  office: [35, 35, 35, 35, 65, 65, 65, 65, 85, null],
};
const EXTRA: Record<string, number> = { oven: 30, fridge: 20, sauna: 20, balcony: 25 };
const BRING = 10, VAT_PERMILLE = 1255;
/* prices:end */
// Sizes of the earlier form, so that a page opened before the update still works.
const oldSizes = new Set(['0–40 m²', '41–60 m²', '61–80 m²', '101–150 m²', '150+ m²']);

type Order = { service: string; size: string; frequency: string; pricing: string; hours: number; condition: string; extras: string[]; supplies: string };
// Price in cents with VAT, or null when a person must make a quote.
export function priceCents(o: Order): number | null {
  const i = BANDS.indexOf(o.size);
  if (i < 0) return null;
  if (o.service === 'office') {
    const n = FIXED.office[i];
    return n === null || o.frequency !== 'weekly' ? null : Math.round((n * VAT_PERMILLE) / 10);
  }
  const regular = o.service === 'home' && o.frequency !== 'once';
  const bring = o.service === 'home' && o.supplies === 'bring' ? BRING : 0;
  if (o.pricing === 'hours') return (o.hours * (regular ? RATE.regular : RATE.once) + bring) * 100;
  const n = FIXED[o.service === 'home' ? (regular ? 'regular' : 'once') : o.service][i];
  if (n === null || o.condition === 'heavy') return null;
  return (n + bring + o.extras.reduce((t, e) => t + (EXTRA[e] ?? 0), 0)) * 100;
}

const text = (v: unknown, max: number): string | null =>
  typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null;
const tooLong = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > max;
const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;

async function openCheckout(key: string, id: string, cents: number, o: Order, lang: 'fi' | 'en', email: string | null): Promise<{ id: string; url: string } | null> {
  const home = `${ORIGIN}/${lang === 'en' ? 'en/' : ''}`;
  const form = new URLSearchParams({
    mode: 'payment', locale: lang,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(cents),
    'line_items[0][price_data][product_data][name]': `MoveX Clean – ${names[lang][o.service]}, ${o.service !== 'office' && o.pricing === 'hours' ? `${o.hours} h` : o.size}`,
    success_url: `${home}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${home}?payment=cancelled`,
    'metadata[cleaning_id]': id,
    'payment_intent_data[metadata][cleaning_id]': id,
    'payment_intent_data[description]': `MoveX Clean ${o.service}`,
    ...(email ? { customer_email: email } : {}),
  });
  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST', signal: AbortSignal.timeout(12_000), body: form,
      headers: { Authorization: `Bearer ${key}`, 'Idempotency-Key': `clean-${id}` },
    });
    const s = await r.json();
    if (r.ok && typeof s.url === 'string') return { id: s.id, url: s.url };
    console.error('Stripe Checkout was not opened.', r.status, s?.error?.code ?? s?.error?.type ?? '');
  } catch {
    console.error('Stripe Checkout could not be reached.');
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return no(405);

  let b: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 10_000) return no(413);
    b = JSON.parse(raw);
    if (typeof b !== 'object' || b === null || Array.isArray(b)) return no(400);
  } catch {
    return no(400);
  }
  // Bots fill the hidden field or answer faster than a person can.
  if (typeof b.website === 'string' && b.website.trim()) return no(400);
  if (typeof b.elapsed !== 'number' || b.elapsed < 3000) return no(400);

  const service = String(b.service), city = String(b.city), size = String(b.size), frequency = String(b.frequency);
  const name = text(b.name, 120), phone = text(b.phone, 40), email = text(b.email, 254);
  const date = text(b.date, 10);
  const pay = b.pay === undefined ? 'quote' : String(b.pay);
  const pricing = service !== 'office' && b.mode === 'hours' ? 'hours' : 'fixed';
  const hours = pricing === 'hours' ? Number(b.hours) : 0;
  const condition = b.condition === 'heavy' && pricing === 'fixed' && service !== 'office' ? 'heavy' : 'normal';
  const extras = Array.isArray(b.extras) && pricing === 'fixed' && service !== 'office' ? [...new Set(b.extras.map(String))] : [];
  const supplies = service === 'home' && b.supplies === 'bring' ? 'bring' : 'own';
  if (
    !Object.hasOwn(services, service) || !cities.has(city) || !(BANDS.includes(size) || oldSizes.has(size)) || !Object.hasOwn(frequencies, frequency) ||
    !name || name.length < 2 || !phone || phone.replace(/\D/g, '').length < 6 ||
    tooLong(b.email, 254) || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) ||
    tooLong(b.address, 200) || tooLong(b.new_address, 200) || tooLong(b.message, 2000) ||
    (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) ||
    !['quote', 'after', 'now'].includes(pay) || (pricing === 'hours' && !(Number.isInteger(hours) && hours >= 2 && hours <= 8)) ||
    extras.some((e) => !Object.hasOwn(extraNames, e))
  ) return no(400);

  const order: Order = { service, size, frequency, pricing, hours, condition, extras, supplies };
  const cents = priceCents(order);
  // The customer must be charged exactly what the page showed.
  if (typeof b.shown_cents === 'number' && b.shown_cents !== cents) return no(409);
  if (pay === 'now' && (cents === null || city === 'Other' || extras.includes('windows') || b.shown_cents !== cents)) return no(400);

  const lang = b.lang === 'en' ? 'en' : 'fi';
  const row = {
    id: crypto.randomUUID(), service, city, size, frequency, needs_move: b.needs_move === true && service !== 'office', name, phone, email,
    address: text(b.address, 200), new_address: text(b.new_address, 200), preferred_date: date, message: text(b.message, 2000), lang,
    page: typeof b.page === 'string' && /^\/[a-z0-9/-]{0,100}$/i.test(b.page) ? b.page : null,
    pay_choice: pay, pricing, hours: hours || null, condition, extras, supplies, price_cents: cents,
    payment_status: pay === 'now' ? 'pending' : 'unpaid',
  };

  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const db = (path: string, init: RequestInit) => fetch(`${url}/rest/v1/cleaning_requests${path}`, {
    ...init, signal: AbortSignal.timeout(8_000),
    headers: { apikey: key!, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
  });
  try {
    const r = await db('', { method: 'POST', body: JSON.stringify(row) });
    if (!r.ok) { console.error('Request not saved.', r.status); return no(500); }
  } catch {
    console.error('Request not saved.');
    return no(500);
  }

  const kind = pay === 'quote' ? 'tarjouspyyntö (ei varaus)' : pay === 'after' ? 'UUSI VARAUS, maksu siivouksen jälkeen' : 'UUSI VARAUS, odottaa verkkomaksua';
  // The customer sees the thank-you only when the owner has really been emailed.
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')?.trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: Deno.env.get('RESEND_FROM_EMAIL')?.trim() || 'MoveX Website <onboarding@resend.dev>',
        to: [OWNER_EMAIL], ...(email ? { reply_to: email } : {}),
        subject: `SIIVOUS – ${kind}: ${name.replace(/[\r\n]+/g, ' ')}`,
        text: Object.entries({
          Type: pay === 'quote' ? 'CLEANING PRICE REQUEST – not a booking' : pay === 'after' ? 'CLEANING BOOKING – customer pays after the cleaning. Confirm the time.' : 'CLEANING BOOKING – customer is paying online now. Wait for the PAID email.',
          Name: name, Phone: phone, Email: email ?? '- (not given: call or WhatsApp)', Service: services[service], City: city === 'Other' ? 'Other town (see address)' : city, Size: size,
          'How often': frequencies[frequency],
          Price: cents === null ? 'Needs a quote' : `${euros(cents)} incl. VAT (${pricing === 'hours' ? `${hours} h by the hour` : 'fixed price'}${service === 'office' ? ', per weekly visit' : ''})`,
          Condition: condition === 'heavy' ? 'NEEDS A LOT OF WORK' : 'Normal',
          Extras: extras.length ? extras.map((e) => extraNames[e]).join(', ') : '-',
          Equipment: service === 'home' ? (supplies === 'bring' ? 'BRING OURS (+€10)' : 'Customer has it') : service === 'office' ? 'Agree with customer' : 'BRING OURS (included)',
          'Also needs a move': row.needs_move ? 'YES' : 'No',
          Address: row.address ?? '-', ...(row.new_address ? { 'New address': row.new_address } : {}), 'Preferred date': date ?? '-', Message: row.message ?? '-',
          Language: lang === 'en' ? 'English' : 'Finnish', 'Sent from page': `${ORIGIN}${row.page ?? '/'}`,
        }).map(([k, v]) => `${k}: ${v}`).join('\n'),
      }),
    });
    if (!r.ok) { console.error('Owner email failed.', r.status); return no(502); }
  } catch {
    console.error('Owner email failed.');
    return no(502);
  }

  const patch: Record<string, unknown> = { email_sent: true };
  let checkout: { id: string; url: string } | null = null;
  if (pay === 'now') {
    const stripe = Deno.env.get('CLEAN_STRIPE_KEY')?.trim();
    checkout = stripe ? await openCheckout(stripe, row.id, cents!, order, lang, email) : null;
    if (checkout) patch.stripe_session_id = checkout.id; else patch.payment_status = 'unpaid';
  }
  await db(`?id=eq.${row.id}`, { method: 'PATCH', body: JSON.stringify(patch) }).catch(() => {});
  return reply(pay === 'now' ? (checkout ? { success: true, checkout_url: checkout.url } : { success: true, checkout_error: true }) : { success: true });
});
