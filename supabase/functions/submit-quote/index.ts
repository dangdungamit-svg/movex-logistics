import { alreadyBooked, getAreaBusy, getBusy, jobOf } from '../_shared/availability.ts';
import { areaOf, clock, workMinutes } from '../_shared/jobtime.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface QuoteRequest {
  name: string;
  email: string;
  phone: string;
  service: string;
  pickup_location: string;
  destination: string;
  preferred_date: string;
  preferred_time: string | null;
  number_of_movers: number | null;
  number_of_rooms: number | null;
  large_items: string | null;
  elevator_available: boolean | null;
  stairs: boolean | null;
  parking_info: string | null;
  message: string | null;
  consent: boolean;
}

interface SubmitQuoteBody extends Partial<QuoteRequest> {
  website?: unknown;
  pay_online?: unknown;
  advance_hours?: unknown;
  lang?: unknown;
  return_path?: unknown;
}

// Price of one hour, VAT included. The customer chooses how many hours to pay online, in half-hour steps from 1 hour.
const advanceCentsByMovers = new Map<number, number>([
  [0, 5000],
  [1, 7500],
  [2, 10000],
  [3, 12500],
]);


const allowedServices = new Set([
  'Van + Driver — €50/h, VAT included',
  'Van + Driver + 1 mover — €75/h, VAT included',
  'Van + Driver + 2 movers — €100/h, VAT included',
  'Van + Driver + 3 movers — €125/h, VAT included',
  'Fixed offer — quote requested',
  'Not sure — recommend an option',
]);

// Package names as the owner reads them in the email.
const packageNames = ['Pakettiauto + kuljettaja – 50 €/h', '1 muuttomies + auto – 75 €/h', '2 muuttomiestä + auto – 100 €/h', '3 muuttomiestä + auto – 125 €/h'];

const moversByService = new Map<string, number>([
  ['Van + Driver — €50/h, VAT included', 0],
  ['Van + Driver + 1 mover — €75/h, VAT included', 1],
  ['Van + Driver + 2 movers — €100/h, VAT included', 2],
  ['Van + Driver + 3 movers — €125/h, VAT included', 3],
]);

interface DenoRuntime {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
}

const runtime = (globalThis as typeof globalThis & { Deno?: DenoRuntime }).Deno;

function jsonResponse(body: Record<string, boolean | string>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function optionalText(value: unknown, maximum: number): string | null | undefined {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || value.trim().length > maximum) return undefined;
  return value.trim();
}

function validDate(value: string | null | undefined): value is string | null {
  if (value === null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Stripe Payment Links (created in the MoveX Logistics Stripe account), one for every package and length: 1, 1.5, 2 … 6 hours.
// No API key is needed: the quote id is passed as client_reference_id and the
// stripe-webhook function marks the quote as paid on checkout.session.completed.
const paymentLinks: string[][] = [
  // Pakettiauto + kuljettaja, 50 EUR/h
  ['fZuaEZ1v9dRd6iZf2ReZ200', 'eVqdRb7TxbJ5fTzaMBeZ208', 'dRm3cxa1F9AXgXD7ApeZ204', '7sY4gB6Pt7sPcHn4odeZ209', '4gM4gB8XB28v22J1c1eZ20a', '6oU14p7Tx9AX6iZf2ReZ20b', 'dRm9AVb5J8wT5eV7ApeZ20c', '5kQcN78XB28vbDjcUJeZ20d', '7sY28t3Dh7sP0YFbQFeZ20e', 'dRm8wRddReVh7n3dYNeZ20f', '4gM3cxa1F14rbDj07XeZ20g'],
  // 1 muuttomies + auto, 75 EUR/h
  ['6oU14p8XB4gDazf6wleZ201', '3cIeVfgq38wTgXD4odeZ20h', '6oU4gB2zdcN9bDj4odeZ205', 'eVq5kFc9N28vePv2g5eZ20i', '7sY14pflZbJ536N07XeZ20j', '7sYfZjc9N5kHePv2g5eZ20k', '9B628tb5JdRd8r74odeZ20l', '14A5kFgq3cN9gXDg6VeZ20m', 'aFa00lddR5kHcHn6wleZ20n', 'cNi3cx6Pt14rgXD3k9eZ20o', 'fZu3cxgq314rfTzf2ReZ20p'],
  // 2 muuttomiestä + auto, 100 EUR/h
  ['8x200la1FdRd36N4odeZ202', 'cNi3cxflZ7sP0YF2g5eZ20q', 'aFa28t4Hl4gD9vb5sheZ206', '14AfZjehVfZl9vbf2ReZ20r', '5kQeVfehVaF1azfdYNeZ20s', 'dRm7sNc9NeVhgXD8EteZ20t', '14AeVf3Dh3czfTzaMBeZ20u', '14A4gB7TxbJ50YFdYNeZ20v', 'eVq14p3Dh00n9vb8EteZ20w', '7sY14pgq300n4aR5sheZ20x', '8x25kF1v900n8r72g5eZ20y'],
  // 3 muuttomiestä + auto, 125 EUR/h
  ['8x228tgq34gD6iZf2ReZ203', '5kQ8wR3DhcN936Ng6VeZ20z', 'bJe3cxa1F8wT5eV07XeZ207', '28E7sN8XB8wT6iZ1c1eZ20A', '4gM3cx8XBfZl7n33k9eZ20B', '28EaEZflZaF1ePv8EteZ20C', '3cI00lgq35kH6iZdYNeZ20D', '28E00l8XB00ndLr2g5eZ20E', '7sYaEZa1FdRd22J6wleZ20F', '4gM6oJ1v914rcHnf2ReZ20G', '28E5kFa1FdRdazf5sheZ20H'],
];
const linkIndex = (hours: number) => (hours - 1) * 2;
// Over 6 hours: one link per package where the amount is filled in from the address (prefilled_amount, in cents).
// The customer can still edit that amount on Stripe's page; the webhook records what was really paid.
const openAmountLinks: string[] = ['9B6aEZ1v900n4aR9IxeZ21H', '28E3cx2zd3cz4aR9IxeZ21I', '28E6oJflZ14rdLr2g5eZ21J', 'cNi6oJ2zd00nbDj4odeZ21K'];
const MAX_ADVANCE_CENTS = 1_000_000; // Largest single payment that Stripe and the database accept.
const validHours = (h: unknown): h is number => typeof h === 'number' && h >= 1 && Number.isInteger(h * 2);

function paymentLinkUrl(options: { quoteId: string; movers: number; hours: number; email: string; lang: 'fi' | 'en' }): string | null {
  const fixed = paymentLinks[options.movers]?.[linkIndex(options.hours)];
  const code = fixed || openAmountLinks[options.movers];
  if (!code) return null;
  const params = new URLSearchParams({
    client_reference_id: options.quoteId,
    prefilled_email: options.email,
    locale: options.lang,
  });
  if (!fixed) params.set('prefilled_amount', String(advanceCentsByMovers.get(options.movers)! * options.hours));
  return `https://buy.stripe.com/${code}?${params.toString()}`;
}


// Owner email via Resend. Needs only RESEND_API_KEY; the sender defaults to onboarding@resend.dev,
// which Resend allows for sending to the account owner's own address (dangdung.amit@gmail.com).
const OWNER_EMAIL = 'dangdung.amit@gmail.com';

async function sendOwnerEmail(subject: string, fields: Record<string, string>) {
  const apiKey = runtime?.env.get('RESEND_API_KEY')?.trim();
  const from = runtime?.env.get('RESEND_FROM_EMAIL')?.trim() || 'MoveX Website <onboarding@resend.dev>';
  const text = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
  try {
    if (apiKey && from) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [OWNER_EMAIL], subject, text }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return;
      console.error('Resend email failed.', response.status);
    }
    if (!apiKey) console.error('Owner email not sent: RESEND_API_KEY is not set.');
  } catch (error) {
    console.error('Owner email could not be sent.', error instanceof Error ? error.message : String(error));
  }
}

// The page the form was sent from, or null. Never a reason to refuse a request.
function sourcePage(value: unknown): string | null {
  return typeof value === 'string' && value.length <= 200 && /^\/[a-z0-9/_-]*$/i.test(value) ? value : null;
}

// Saved after the booking and in its own table: if this fails, the booking is not affected.
async function saveSourcePage(supabaseUrl: string, quoteId: string, page: string | null) {
  const key = runtime?.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!page || !key) return;
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/booking_sources`, {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ quote_id: quoteId, page }),
      signal: AbortSignal.timeout(3_000),
    });
    if (!response.ok) console.error('Source page could not be saved.', response.status);
  } catch {
    console.error('Source page could not be saved.');
  }
}

async function notifyByEmail(request: QuoteRequest, payment?: { amountCents: number; hours: number }, note?: string, page?: string | null) {
  const isQuote = request.number_of_movers === null;
  const label = isQuote ? 'TARJOUSPYYNTÖ (ei varaus)' : payment ? 'UUSI VARAUS – odottaa maksua' : 'UUSI VARAUS – vahvista aika';
  await sendOwnerEmail(`${label}: ${request.name.replace(/[\r\n]+/g, ' ').trim()}`, {
    Type: isQuote ? 'PRICE REQUEST ONLY – not a booking' : 'BOOKING – agree the time with the customer',
    ...(note ? { Calendar: note } : {}),
    Name: request.name,
    Phone: request.phone ?? '-',
    Email: request.email,
    Service: request.number_of_movers === null ? request.service : packageNames[request.number_of_movers],
    Pickup: request.pickup_location ?? '-',
    Destination: request.destination ?? '-',
    'Preferred date': request.preferred_date ?? '-',
    'Preferred time': request.preferred_time ?? 'Flexible',
    'Large items': request.large_items ?? '-',
    'Online payment': payment
      ? `Customer is paying the booking advance €${(payment.amountCents / 100).toFixed(2)} (${payment.hours} h) online (wait for the PAID email)`
      : isQuote ? '-' : 'No – the customer pays after the move',
    Message: request.message ?? '-',
    ...(page ? { 'Sent from page': `https://movexlogistics.fi${page}` } : {}),
  });
}

runtime?.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') return jsonResponse({ success: false }, 405);
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 12_000) return jsonResponse({ success: false }, 413);

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return jsonResponse({ success: false }, 400);
  }
  if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
    return jsonResponse({ success: false }, 400);
  }
  const body = parsedBody as SubmitQuoteBody;

  if (typeof body.website === 'string' && body.website.trim()) {
    return jsonResponse({ success: false }, 400);
  }

  const name = optionalText(body.name, 120);
  const email = optionalText(body.email, 254);
  const phone = optionalText(body.phone, 40);
  const service = optionalText(body.service, 120);
  const pickup = optionalText(body.pickup_location, 300);
  const destination = optionalText(body.destination, 300);
  const preferredDate = optionalText(body.preferred_date, 10);
  const preferredTime = optionalText(body.preferred_time, 5);
  const largeItems = optionalText(body.large_items, 2000);
  const parkingInfo = optionalText(body.parking_info, 1000);
  const message = optionalText(body.message, 4000);
  const numberOfMovers = body.number_of_movers;
  const numberOfRooms = body.number_of_rooms;
  const elevatorAvailable = body.elevator_available;
  const stairs = body.stairs;
  const payOnline = body.pay_online === true;
  const advanceHours = body.advance_hours ?? 1;
  const lang: 'fi' | 'en' = body.lang === 'en' ? 'en' : 'fi';

  if (
    !name || name.length < 2 ||
    !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    !phone ||
    !service || !allowedServices.has(service) ||
    (moversByService.has(service) ? moversByService.get(service) !== numberOfMovers : numberOfMovers !== null) ||
    !pickup ||
    !destination ||
    !preferredDate || !validDate(preferredDate) ||
    preferredTime === undefined || (preferredTime !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime)) ||
    numberOfMovers === undefined ||
    (numberOfMovers !== null && (typeof numberOfMovers !== 'number' || !Number.isInteger(numberOfMovers) || numberOfMovers < 0 || numberOfMovers > 3)) ||
    numberOfRooms !== null && numberOfRooms !== undefined && (
      typeof numberOfRooms !== 'number' || !Number.isInteger(numberOfRooms) || numberOfRooms < 1 || numberOfRooms > 100
    ) ||
    largeItems === undefined ||
    parkingInfo === undefined ||
    message === undefined ||
    elevatorAvailable !== null && elevatorAvailable !== undefined && typeof elevatorAvailable !== 'boolean' ||
    stairs !== null && stairs !== undefined && typeof stairs !== 'boolean' ||
    body.consent !== true ||
    (payOnline && !validHours(advanceHours)) ||
    (payOnline && (numberOfMovers === null || !advanceCentsByMovers.has(numberOfMovers) || advanceCentsByMovers.get(numberOfMovers)! * (advanceHours as number) > MAX_ADVANCE_CENTS))
  ) {
    return jsonResponse({ success: false }, 400);
  }

  const supabaseUrl = runtime?.env.get('SUPABASE_URL');
  const supabaseAnonKey = runtime?.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Quote submission database is not configured.');
    return jsonResponse({ success: false }, 500);
  }

  // A busy calendar never stops a request: the owner only sees it in the email and agrees the time with the customer.
  let note: string | undefined;
  try {
    const area = preferredTime ? areaOf(pickup.replace(/\([^)]*\)\s*$/, '')) : null;
    if (area && preferredTime && numberOfMovers !== null) {
      const [h, m] = preferredTime.split(':').map(Number), start = h * 60 + m;
      const work = workMinutes(jobOf({ pickup, destination, items: largeItems, message, movers: numberOfMovers }));
      const hits = ((await getAreaBusy())[area][preferredDate] ?? []).filter(([x, y]) => x < start + work && y > start);
      note = `${hits.length ? `Another job in this area at ${hits.map(([x, y]) => `${clock(x)}–${clock(y)}`).join(', ')} that day.` : 'This time is free in this area.'} Estimated work ${work / 60} h (${clock(start)}–${clock(start + work)}).`;
    } else {
      const taken = alreadyBooked(await getBusy(true), preferredDate, preferredTime ?? null);
      note = taken ? `Your calendar already has something at ${taken} that day.` : 'Your calendar is free at that time.';
    }
  } catch (error) {
    console.error('Calendar check failed.', error instanceof Error ? error.message : 'unknown error');
  }

  const quoteId = crypto.randomUUID();
  const page = sourcePage(body.return_path);
  const advanceCents = payOnline && numberOfMovers !== null ? advanceCentsByMovers.get(numberOfMovers)! * (advanceHours as number) : null;

  const quote: QuoteRequest = {
    name,
    email,
    phone,
    service,
    pickup_location: pickup,
    destination,
    preferred_date: preferredDate,
    preferred_time: preferredTime ?? null,
    number_of_movers: numberOfMovers,
    number_of_rooms: numberOfRooms ?? null,
    large_items: largeItems,
    elevator_available: elevatorAvailable ?? null,
    stairs: stairs ?? null,
    parking_info: parkingInfo,
    message,
    consent: true,
  };

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/quote_requests`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: 'Bearer ' + supabaseAnonKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        id: quoteId,
        payment_status: advanceCents !== null ? 'pending' : 'unpaid',
        name: quote.name,
        email: quote.email,
        phone: quote.phone,
        service: quote.service,
        pickup_location: quote.pickup_location,
        destination: quote.destination,
        preferred_date: quote.preferred_date,
        preferred_time: quote.preferred_time,
        number_of_movers: quote.number_of_movers,
        number_of_rooms: quote.number_of_rooms,
        large_items: quote.large_items,
        elevator_available: quote.elevator_available,
        stairs: quote.stairs,
        parking_info: quote.parking_info,
        message: quote.message,
        consent: quote.consent,
      }),
    });
    if (!response.ok) {
      console.error('Quote request could not be saved.', response.status, await response.text());
      return jsonResponse({ success: false }, 400);
    }
  } catch {
    console.error('Quote request could not be saved.');
    return jsonResponse({ success: false }, 500);
  }

  // Side by side, so the customer does not wait longer than before.
  await Promise.all([
    notifyByEmail(quote, advanceCents !== null ? { amountCents: advanceCents, hours: advanceHours as number } : undefined, note, page),
    saveSourcePage(supabaseUrl, quoteId, page),
  ]);

  if (advanceCents !== null && numberOfMovers !== null) {
    const checkoutUrl = paymentLinkUrl({ quoteId, movers: numberOfMovers, hours: advanceHours as number, email: quote.email, lang });
    if (!checkoutUrl) return jsonResponse({ success: true, checkout_error: true });
    return jsonResponse({ success: true, checkout_url: checkoutUrl });
  }

  return jsonResponse({ success: true });
});
