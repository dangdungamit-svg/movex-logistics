// Quote requests, bookings and online payments from clean.movexlogistics.fi: saves the request, emails the owner
// and, when the customer pays now, sends them to the Stripe Payment Link of that price. The price is always worked out here, never taken from the browser.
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

// Stripe Payment Links, one for every total up to 350 €. No API key is needed. Bigger jobs are paid after the cleaning.
// The booking id goes along with a "clean-" prefix, so the moving site's stripe-webhook never takes it for a moving booking.
const LINKS: Record<number, string> = {
  4393: '00w9AVb5J7sP5eV7ApeZ20K', 6000: '8x2cN74HlcN922Jf2ReZ20I', 6500: 'dRm00l6PtcN936N8EteZ20L', 7000: 'fZueVfehVbJ57n37ApeZ20M',
  7500: 'dRmdRbgq3eVh8r72g5eZ20N', 8000: '14AeVf3Dh3cz7n3g6VeZ20O', 8158: '4gMaEZgq3bJ5bDj8EteZ20P', 8500: '28EaEZ2zdaF14aRdYNeZ20Q',
  9000: 'aFafZj8XBfZlfTzg6VeZ20R', 9500: '00wdRbddR00nePvaMBeZ20S', 10000: '14AaEZb5JfZl4aR7ApeZ20T', 10500: '4gMeVf7TxaF136N6wleZ20U',
  10668: '14AdRbddR00n0YF9IxeZ20V', 11000: '3cIeVfddRdRdfTz07XeZ20W', 11500: 'fZubJ38XB5kHdLrcUJeZ20X', 12000: '8x2aEZ3DhaF19vb3k9eZ20Y',
  12500: 'dRm28tehVaF1cHn1c1eZ20Z', 13000: 'bJeeVfc9N28v36NcUJeZ210', 13500: 'eVqeVf7TxdRd6iZ4odeZ211', 14000: '14A6oJ7TxdRddLraMBeZ212',
  14500: 'dRmaEZddR3cz22J7ApeZ213', 15000: '3cIcN7a1FcN922J07XeZ214', 15500: '6oU14p5Lp7sPdLr1c1eZ215', 16000: 'eVq5kF0r5fZl36NdYNeZ216',
  16500: '28E5kFb5J28v5eV6wleZ217', 17000: 'dRm6oJc9NbJ522JcUJeZ218', 17500: 'bJefZjb5JaF1ePvcUJeZ219', 18000: '6oUbJ38XBeVh7n34odeZ21a',
  18500: 'eVq9AV5LpeVhfTz3k9eZ21b', 19000: 'fZuaEZ1v96oLdLr9IxeZ21c', 19500: 'cNiaEZ7Tx14rfTz2g5eZ21d', 20000: 'cNi9AV5LpdRd0YF4odeZ21e',
  20500: '9B65kFb5J7sP8r72g5eZ21f', 21000: '4gM7sN8XB7sP9vbcUJeZ21g', 21500: '3cIfZj1v99AXazfcUJeZ21h', 22000: 'aFa3cxehV5kHdLr2g5eZ21i',
  22500: '4gMfZj6Pt3czazf4odeZ21j', 23000: 'eVq5kF6Pt4gD0YFcUJeZ21k', 23500: 'bJefZj8XBbJ5azfdYNeZ21l', 24000: '14AcN77Tx6oLcHng6VeZ21m',
  24500: '8x2aEZ6PtbJ5azf8EteZ21n', 25000: '5kQ5kF4Hl14r8r7cUJeZ21o', 25500: '7sY4gB4Hl6oLfTzg6VeZ21p', 26000: 'bJe7sN5LpbJ5dLr4odeZ21q',
  26500: 'dRm00lgq34gD5eVcUJeZ21r', 27000: '6oU8wRb5J00n0YF3k9eZ21s', 27500: 'cNi28tb5JfZlfTzf2ReZ21x', 28000: 'aFabJ30r56oLdLr3k9eZ21t',
  28500: '00w5kF1v98wTfTz3k9eZ21A', 29000: '6oU6oJ5Lp5kH8r76wleZ21y', 29500: '28E6oJddR28v6iZcUJeZ21z', 30000: 'bJe5kFb5J8wT7n307XeZ21u',
  30500: 'bJe4gB6Pt8wT4aR4odeZ21B', 31500: '3cI00l3DhdRd8r72g5eZ21C', 32000: '28EcN71v96oL0YF9IxeZ21v', 32500: '28E00lc9NeVh6iZ3k9eZ21D',
  33000: '5kQbJ34Hl7sP4aR07XeZ21E', 34000: 'cNi4gB2zd8wT5eV3k9eZ21F', 34500: '5kQeVf8XB6oLgXD6wleZ21G', 35000: '9B6fZj7Tx6oL4aRaMBeZ21w',
};
function paymentUrl(id: string, cents: number, lang: 'fi' | 'en', email: string | null): string | null {
  const code = LINKS[cents];
  return code ? `https://buy.stripe.com/${code}?${new URLSearchParams({ client_reference_id: `clean-${id}`, locale: lang, ...(email ? { prefilled_email: email } : {}) })}` : null;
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
  if (pay === 'now' && (cents === null || !LINKS[cents] || city === 'Other' || extras.includes('windows') || b.shown_cents !== cents)) return no(400);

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
          Type: pay === 'quote' ? 'CLEANING PRICE REQUEST – not a booking' : pay === 'after' ? 'CLEANING BOOKING – customer pays after the cleaning. Confirm the time.' : `CLEANING BOOKING – customer went to pay ${euros(cents!)} online. Check in Stripe that ${euros(cents!)} has arrived before you confirm the time.`,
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

  await db(`?id=eq.${row.id}`, { method: 'PATCH', body: JSON.stringify({ email_sent: true }) }).catch(() => {});
  if (pay !== 'now') return reply({ success: true });
  const checkout = paymentUrl(row.id, cents!, lang, email);
  return reply(checkout ? { success: true, checkout_url: checkout } : { success: true, checkout_error: true });
});
