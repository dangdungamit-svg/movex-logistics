// Server of the partner app (movexlogistics.fi/partner/).
// Deploy with --no-verify-jwt: every action is checked here (login, one-time link or the timer's own key).
// A partner sees the price of a fixed-price job. A partner never gets the hourly rates (settled later with the office), the office note, or the customer's name and phone before accepting.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import webpush from 'npm:web-push@3.6.7';
import { busyFromIcs, helsinki, jobOf } from '../_shared/availability.ts';
import { areaOf, workMinutes } from '../_shared/jobtime.ts';

const env = (n: string) => Deno.env.get(n)?.trim() ?? '';
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
const OWNER_EMAIL = 'dangdung.amit@gmail.com';
const APP = 'https://movexlogistics.fi/partner/';
// Raise this when TERMS in public/partner/app.js changes: every partner is then asked to accept again.
const TERMS_VERSION = 1;
const termsAt = (p: Row): string | null => (p.terms_version === TERMS_VERSION ? p.terms_at : null);
const headers = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json', 'Cache-Control': 'no-store',
};
class Refused extends Error { constructor(message: string, readonly status = 400) { super(message); } }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const ok = <T>(r: { data: T; error: { message: string } | null }): NonNullable<T> => {
  if (r.error) throw new Error(r.error.message);
  return r.data as NonNullable<T>;
};
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown, a: number, b: number) => (typeof v === 'number' && Number.isInteger(v) && v >= a && v <= b ? v : null);
const isDay = (v: unknown): v is string => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const when = (j: Row) => `${new Date(j.day + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}${j.start_min === null ? ', time open' : ' at ' + clock(j.start_min)}`;
const today = () => helsinki(Date.now()).day;
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const secret = async (key: string) => (await db.from('partner_private').select('value').eq('key', key).maybeSingle()).data?.value as string | undefined;

// ---- Messages ----
async function email(to: string, subject: string, body: string) {
  const key = env('RESEND_API_KEY');
  if (!key) return console.error('Email not sent: RESEND_API_KEY is not set.');
  // The company address first. The sender that Resend always allows works only for the owner's own address.
  const senders = ['MoveX Logistics <info@movexlogistics.fi>', ...(to === OWNER_EMAIL ? [env('RESEND_FROM_EMAIL') || 'MoveX partner app <onboarding@resend.dev>'] : [])];
  for (const from of senders) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject: subject.replace(/[\r\n]+/g, ' '), text: body }), signal: AbortSignal.timeout(8_000),
      });
      if (r.ok) return;
      console.error('Email failed.', r.status);
    } catch { console.error('Email failed.'); }
  }
}

const PUSH_HOSTS = /^(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]*push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
async function vapid() {
  let v = await secret('vapid');
  if (!v) {
    await db.from('partner_private').upsert({ key: 'vapid', value: JSON.stringify(webpush.generateVAPIDKeys()) }, { onConflict: 'key', ignoreDuplicates: true });
    v = await secret('vapid');
  }
  return JSON.parse(v!) as { publicKey: string; privateKey: string };
}
async function push(userId: string | null, title: string, body: string) {
  if (!userId) return;
  try {
    const subs = ok(await db.from('partner_push').select().eq('user_id', userId)) as Row[];
    if (!subs.length) return;
    const keys = await vapid();
    await Promise.all(subs.map(async (s) => {
      const d = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body }),
        { vapidDetails: { subject: 'mailto:info@movexlogistics.fi', ...keys }, TTL: 86_400, urgency: 'high' });
      const r = await fetch(d.endpoint, { method: 'POST', headers: d.headers as Record<string, string>, body: d.body as BodyInit, signal: AbortSignal.timeout(6_000) });
      if (r.status === 404 || r.status === 410) await db.from('partner_push').delete().eq('endpoint', s.endpoint);
      else if (!r.ok) console.error('Push failed.', r.status);
    }));
  } catch (e) { console.error('Push failed.', e instanceof Error ? e.message : ''); }
}
async function tellOffice(subject: string, body: string, job?: Row, mail = true) {
  await db.from('partner_events').insert({ job_id: job?.id ?? null, what: subject.slice(0, 200) });
  const admins = ok(await db.from('admin_users').select('user_id')) as Row[];
  await Promise.all([...admins.map((a) => push(a.user_id, subject, body)), mail ? email(OWNER_EMAIL, subject, `${body}\n\n${APP}`) : null]);
}
async function tellPartner(p: Row, subject: string, body: string) {
  if (p.owner) return; // the office's own job
  await Promise.all([push(p.user_id, subject, body), email(p.email, subject, `${body}\n\nOpen the app: ${APP}`)]);
}

// ---- Jobs ----
const town = (a: string) => a.split(',').pop()!.replace(/\d{5}/, '').trim();
// Fixed: the price agreed with the customer, which the partner sees. Hour: what the partner is paid, only for the office.
const fixedPrice = (j: Row) => (j.pay_type === 'fixed' && j.pay ? Number(j.pay) : null);
const short = (j: Row) => `${town(j.from_address)} to ${town(j.to_address)}`;
// Before a job is accepted, the flat number is left out: "Street 4 24, 00250 Helsinki" → "Street 4, 00250 Helsinki".
export const noFlat = (a: string) => a.replace(/^(\D*\d+(?:\s?[a-z](?![a-zåäö0-9]))?)[^,]*/i, '$1');

function rateOf(p: Row, movers: number, day: string): number | null {
  const weekend = [0, 6].includes(new Date(day + 'T12:00:00Z').getUTCDay());
  const r = movers === 2 && weekend ? p.rate_2_weekend ?? p.rate_2 : p[`rate_${movers}`];
  return r === null || r === undefined ? null : Number(r);
}
// "Street 4, 00250 Helsinki (floor 5, lift)" → address and access.
function place(x: string) {
  const m = x.match(/^(.*?)\s*\(([^)]*)\)\s*$/), a = m?.[2] ?? '';
  const f = a.match(/(?:kerros|floor)\s*(\d+)/i)?.[1];
  const lift = /ei hissiä|no lift/i.test(a) ? 'no lift' : /hissi|lift/i.test(a) ? 'lift' : '';
  return { address: (m ? m[1] : x).trim(), access: [f === undefined ? '' : f === '0' ? 'ground floor' : `floor ${f}`, lift].filter(Boolean).join(', ') };
}
const hideContact = (x: string) => x.replace(/[^\s@]+@[^\s@]+/g, '').replace(/\+?\d[\d ()-]{6,}\d/g, '');
export function fromQuote(q: Row) {
  const a = place(q.pickup_location), b = place(q.destination), msg = String(q.message ?? '');
  const work = workMinutes(jobOf({ pickup: q.pickup_location, destination: q.destination, items: q.large_items, message: msg, movers: q.number_of_movers }));
  const boxes = msg.match(/(\d+)\s*(?:laatikkoa|boxes)/i)?.[1], fix = /purku\/kokoaminen|dismantling\/assembly/i.test(msg);
  const t = /^([01]\d|2[0-3]):[0-5]\d$/.test(q.preferred_time ?? '') ? q.preferred_time.split(':').map(Number) : null;
  return {
    quote_id: q.id, day: q.preferred_date, start_min: t ? t[0] * 60 + t[1] : null, work_min: Math.min(1440, Math.max(30, work)), movers: q.number_of_movers ?? 2,
    from_address: a.address, from_access: a.access, to_address: b.address, to_access: b.access,
    items: hideContact([q.large_items, boxes ? `${boxes} boxes` : ''].filter(Boolean).join('\n')).slice(0, 2000),
    note: fix ? 'Furniture needs taking apart and putting together.' : '',
    customer_name: q.name, customer_phone: q.phone ?? '',
    office_note: `From the website. ${q.number_of_movers === null ? 'The customer asked for a fixed price.' : 'Hourly booking.'}${q.payment_status === 'paid' ? ' Advance paid online.' : q.payment_status === 'pending' ? ' The customer started an online payment that has not arrived.' : ''}`,
  };
}

async function partnerOf(id: number | null): Promise<Row> {
  const p = id === null ? null : (await db.from('partners').select().eq('id', id).maybeSingle()).data;
  if (!p) throw new Refused('Choose a partner first.');
  return p;
}
/** The office itself, for the jobs the owner does. It has no login of its own, so it never affects the booking form. */
async function owner(): Promise<Row> {
  const p = (await db.from('partners').select().eq('owner', true).maybeSingle()).data;
  if (!p) throw new Refused('Your own profile was not found.');
  return p;
}
async function send(job: Row, partner: Row) {
  if (partner.owner) throw new Refused('Choose a partner, or press "I\'ll do it".');
  if (!partner.user_id) throw new Refused(`${partner.name} has not opened the app yet. Send the login link first.`);
  if (job.day < today()) throw new Refused('The date has already passed.');
  // The hourly pay follows the partner who gets the job.
  const rate = job.pay_type !== 'fixed' && (!job.pay || job.partner_id !== partner.id) ? rateOf(partner, job.movers, job.day) : null;
  const sent = ok(await db.from('partner_jobs').update({ status: 'new', partner_id: partner.id, ...(rate ? { pay_type: 'hour', pay: rate } : {}), sent_at: new Date().toISOString(), answered_at: null, late_alert_at: null })
    .eq('id', job.id).in('status', ['review', 'declined', 'new']).select()) as Row[];
  if (!sent.length) throw new Refused('This job has already changed. Look at it again.');
  await db.from('partner_events').insert({ job_id: job.id, what: `Job ${job.id} sent to ${partner.name}` });
  await tellPartner(partner, `New MoveX job: ${short(job)}`, `${when(job)}\n${fixedPrice(job) ? `Fixed price €${fixedPrice(job)}\n` : ''}Please accept or decline.`);
}

/** New website bookings. Those inside a partner's area can go straight to them, all others wait for the office. Runs on a timer, so the booking form does not depend on it. */
async function importBookings() {
  const since = await secret('import_since');
  if (!since) return;
  const quotes = ok(await db.from('quote_requests').select('id, created_at, name, email, phone, pickup_location, destination, preferred_date, preferred_time, number_of_movers, large_items, message, payment_status')
    .gte('created_at', since).gte('preferred_date', today()).neq('status', 'cancelled').order('created_at').limit(200)) as Row[];
  if (!quotes.length) return;
  const have = new Set((ok(await db.from('partner_jobs').select('quote_id').in('quote_id', quotes.map((q) => q.id))) as Row[]).map((x) => x.quote_id));
  const partners = ok(await db.from('partners').select().order('id')) as Row[];
  for (const q of quotes) {
    if (have.has(q.id)) continue;
    try {
      const a = areaOf(place(q.pickup_location ?? '').address), b = areaOf(place(q.destination ?? '').address);
      // Long moves are priced and driven by the office. Partners get moves inside their own area.
      const partner = a && a === b ? partners.find((p) => p.area === a && !p.owner) ?? null : null;
      if (q.number_of_movers === null) continue; // a price request is not a booking: the office adds it after the customer has accepted
      if (/^test\b/i.test(q.name) || /^dangdung/i.test(q.email)) continue;
      if (q.payment_status === 'pending' && Date.now() - Date.parse(q.created_at) < 30 * 60_000) continue; // the customer may still be paying
      const values: Row = { ...fromQuote(q), partner_id: partner?.id ?? null, customer_rate: [50, 75, 100, 125][q.number_of_movers] ?? null };
      const rate = !partner ? null : rateOf(partner, q.number_of_movers, q.preferred_date);
      if (rate) { values.pay_type = 'hour'; values.pay = rate; }
      const added = ok(await db.from('partner_jobs').upsert(values, { onConflict: 'quote_id', ignoreDuplicates: true }).select()) as Row[];
      if (!added.length) continue;
      if (rate && partner && partner.auto_send && !partner.paused && partner.user_id && q.payment_status !== 'pending') await send(added[0], partner);
      else await tellOffice(`Job ${added[0].id} is waiting for you`, `${short(added[0])}, ${when(added[0])}\nDo it yourself or send it to a partner.`, added[0], false);
    } catch (e) { console.error('Booking could not be imported.', e instanceof Error ? e.message : ''); }
  }
}

async function readCalendar(p: Row) {
  const mark = (good: boolean) => db.from('partners').update({ ics_checked_at: new Date().toISOString(), ics_ok: good }).eq('id', p.id);
  try {
    const r = await fetch(p.ics_url, { signal: AbortSignal.timeout(10_000), redirect: 'error' });
    if (!r.ok) throw new Error(String(r.status));
    const busy = busyFromIcs(await r.text()), rows = new Map<string, Row>();
    for (const [day, list] of Object.entries(busy)) for (const [a, b] of list) if (day >= today()) rows.set(`${day} ${a} ${b}`, { partner_id: p.id, day, start_min: a, end_min: b, source: 'google' });
    ok(await db.from('partner_busy').delete().eq('partner_id', p.id).eq('source', 'google').select('day'));
    if (rows.size) ok(await db.from('partner_busy').upsert([...rows.values()]).select('day'));
    await mark(true);
    return true;
  } catch { console.error('Partner calendar could not be read.'); await mark(false); return false; }
}

async function tick() {
  await importBookings();
  const late = ok(await db.from('partner_jobs').select('*, partners(name)').eq('status', 'new').is('late_alert_at', null).lt('sent_at', new Date(Date.now() - 2 * 3_600_000).toISOString())) as Row[];
  for (const j of late) {
    const mine = ok(await db.from('partner_jobs').update({ late_alert_at: new Date().toISOString() }).eq('id', j.id).eq('status', 'new').is('late_alert_at', null).select('id')) as Row[];
    if (mine.length) await tellOffice(`No answer for 2 hours: job ${j.id}`, `${j.partners?.name ?? 'The partner'} has not answered.\n${short(j)}, ${when(j)}`, j);
  }
  const cals = ok(await db.from('partners').select().not('ics_url', 'is', null).or(`ics_checked_at.is.null,ics_checked_at.lt.${new Date(Date.now() - 9 * 60_000).toISOString()}`)) as Row[];
  for (const p of cals) await readCalendar(p);
  await db.from('partner_links').delete().lt('expires_at', new Date().toISOString());
}

// ---- Login links ----
async function newLink(who: { partner_id?: number; admin_id?: string }, hours: number) {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (who.partner_id) await db.from('partner_links').delete().eq('partner_id', who.partner_id);
  ok(await db.from('partner_links').insert({ ...who, token_hash: await sha(token), expires_at: new Date(Date.now() + hours * 3_600_000).toISOString() }).select('token_hash'));
  return `${APP}#k=${token}`; // after #, so the link's key is never sent to a web server log
}
async function linkOwner(token: unknown) {
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) throw new Refused('This link does not work. Ask MoveX for a new one.');
  const l = (await db.from('partner_links').select().eq('token_hash', await sha(token)).gt('expires_at', new Date().toISOString()).maybeSingle()).data as Row | null;
  if (!l) throw new Refused('This link has expired or has been used. Ask MoveX for a new one.');
  if (l.admin_id) {
    const u = await db.auth.admin.getUserById(l.admin_id);
    return { link: l, email: u.data.user?.email ?? '', name: 'MoveX office', user_id: l.admin_id as string, partner: null as Row | null };
  }
  const p = await partnerOf(l.partner_id);
  return { link: l, email: p.email as string, name: p.name as string, user_id: p.user_id as string | null, partner: p as Row | null };
}

const open: Record<string, (b: Row) => Promise<unknown>> = {
  async pushkey() { return { key: (await vapid()).publicKey }; }, // a public key
  async link(b) { const o = await linkOwner(b.token); return { email: o.email, name: o.name }; },
  async password(b) {
    const o = await linkOwner(b.token);
    if (typeof b.password !== 'string' || b.password.length < 8 || b.password.length > 72) throw new Refused('Use 8 to 72 characters.');
    // The link is used up first, so it cannot work twice.
    if (!(ok(await db.from('partner_links').delete().eq('token_hash', o.link.token_hash).select('token_hash')) as Row[]).length) throw new Refused('This link has already been used.');
    if (o.user_id) {
      const r = await db.auth.admin.updateUserById(o.user_id, { password: b.password });
      if (r.error) throw new Refused('The password was not accepted. Ask MoveX for a new link and try another password.');
    } else {
      const r = await db.auth.admin.createUser({ email: o.email, password: b.password, email_confirm: true });
      if (r.error || !r.data.user) throw new Refused('The login could not be made. Ask MoveX for help.');
      ok(await db.from('partners').update({ user_id: r.data.user.id }).eq('id', o.partner!.id).select('id'));
      await tellOffice(`${o.name} opened the partner app`, 'New hourly bookings in their area can now go to them.', undefined, true);
    }
    return { email: o.email };
  },
  // Only the office. The link goes to the owner's own address and nowhere else, whoever asks.
  async forgot() {
    const a = ok(await db.from('admin_users').select('user_id').limit(1)) as Row[];
    const recent = ok(await db.from('partner_links').select('token_hash').not('admin_id', 'is', null).gt('created_at', new Date(Date.now() - 10 * 60_000).toISOString())) as Row[];
    if (a.length && !recent.length) await email(OWNER_EMAIL, 'Choose a new password – MoveX office', `Open this link to choose a new password. It works once, for 24 hours. It also changes the password of movexlogistics.fi/admin.\n\n${await newLink({ admin_id: a[0].user_id }, 24)}\n\nIf you did not ask for this, do nothing.`);
    return {};
  },
};

// ---- Signed in ----
interface Me { id: string; admin: boolean; partner: Row | null }
async function whoIs(request: Request): Promise<Me> {
  const token = request.headers.get('authorization')?.replace(/^Bearer /i, '') ?? '';
  const { data } = token ? await db.auth.getUser(token) : { data: { user: null } };
  if (!data.user) throw new Refused('Please log in again.', 401);
  const [a, p] = await Promise.all([db.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle(), db.from('partners').select().eq('user_id', data.user.id).maybeSingle()]);
  if (!a.data && !p.data) throw new Refused('This login has no access here.', 403);
  return { id: data.user.id, admin: !!a.data, partner: p.data };
}

const since = () => new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
export function forPartner(j: Row) {
  const mine = ['accepted', 'way', 'working', 'done'].includes(j.status);
  return {
    id: j.id, status: j.status, day: j.day, start_min: j.start_min, work_min: j.work_min, movers: j.movers,
    ...(fixedPrice(j) ? { pay_type: 'fixed', pay: fixedPrice(j) } : {}),
    from_address: mine ? j.from_address : noFlat(j.from_address), from_access: j.from_access, to_address: mine ? j.to_address : noFlat(j.to_address), to_access: j.to_access,
    items: j.items, note: j.note, work_start: j.work_start, worked_min: j.worked_min, sent_at: j.sent_at,
    ...(mine ? { customer_name: j.customer_name, customer_phone: j.customer_phone } : {}),
  };
}
async function state(me: Me) {
  const base = { now: new Date().toISOString(), today: today(), pushKey: (await vapid()).publicKey };
  if (me.admin) {
    const [jobs, partners, events] = await Promise.all([
      db.from('partner_jobs').select().gte('day', since()).order('day').order('start_min'), db.from('partners').select().order('id'),
      db.from('partner_events').select('at, what').order('id', { ascending: false }).limit(20),
    ]);
    return { ...base, role: 'office', jobs: ok(jobs), events: ok(events), partners: (ok(partners) as Row[]).map(({ ics_url, user_id, ...p }) => ({ ...p, terms_at: termsAt(p), me: p.owner, calendar: !!ics_url, active: !!user_id || p.owner })) };
  }
  const p = me.partner!;
  const [jobs, busy] = await Promise.all([
    db.from('partner_jobs').select().eq('partner_id', p.id).in('status', ['new', 'accepted', 'way', 'working', 'done']).gte('day', since()).order('day').order('start_min'),
    db.from('partner_busy').select('day, start_min, end_min, source').eq('partner_id', p.id).gte('day', base.today).order('day').limit(2000),
  ]);
  return { ...base, role: 'partner', name: p.name, business_id: p.business_id, traficom_ok: p.traficom_ok, insurance_ok: p.insurance_ok, terms_at: termsAt(p), paused: p.paused, calendar: !!p.ics_url, calendar_ok: p.ics_ok, jobs: (ok(jobs) as Row[]).map(forPartner), busy: ok(busy) };
}

async function step(me: Me, b: Row, from: string[], values: Row) {
  const id = int(b.id, 1, 1e9);
  const rows = ok(await db.from('partner_jobs').update(values).eq('id', id ?? 0).eq('partner_id', me.partner!.id).in('status', from).select()) as Row[];
  if (!rows.length) throw new Refused('This job has changed. The list is now up to date.', 409);
  return rows[0];
}
const partnerActions: Record<string, (me: Me, b: Row) => Promise<unknown>> = {
  async terms(me) {
    const p = me.partner!;
    if (termsAt(p)) return;
    ok(await db.from('partners').update({ terms_at: new Date().toISOString(), terms_version: TERMS_VERSION }).eq('id', p.id).select('id'));
    me.partner = await partnerOf(p.id);
    await tellOffice(`${p.name} accepted the partner terms`, `Version ${TERMS_VERSION} of the terms.`);
  },
  async accept(me, b) {
    if (!termsAt(me.partner!)) throw new Refused('Close the app and open it again. Then accept the partner terms first.');
    const j = await step(me, b, ['new'], { status: 'accepted', answered_at: new Date().toISOString() });
    await tellOffice(`Job ${j.id} accepted by ${me.partner!.name}`, `${short(j)}, ${when(j)}`, j);
  },
  async decline(me, b) { const j = await step(me, b, ['new'], { status: 'declined', answered_at: new Date().toISOString() }); await tellOffice(`Job ${j.id} declined by ${me.partner!.name}`, `${short(j)}, ${when(j)}\nSend it to someone else.`, j); },
  async way(me, b) { const j = await step(me, b, ['accepted'], { status: 'way' }); await tellOffice(`Job ${j.id}: ${me.partner!.name} is on the way`, short(j), j, false); },
  async start(me, b) { const j = await step(me, b, ['accepted', 'way'], { status: 'working', work_start: new Date().toISOString() }); await tellOffice(`Job ${j.id}: work started`, short(j), j, false); },
  async finish(me, b) {
    const id = int(b.id, 1, 1e9) ?? 0, cur = (await db.from('partner_jobs').select('work_start').eq('id', id).maybeSingle()).data;
    const min = Math.min(6000, Math.max(0, Math.round((Date.now() - Date.parse(cur?.work_start ?? new Date().toISOString())) / 60_000)));
    const j = await step(me, b, ['working'], { status: 'done', work_end: new Date().toISOString(), worked_min: min });
    await tellOffice(`Job ${j.id} finished by ${me.partner!.name}`, `${short(j)}\nWorking time ${Math.floor(min / 60)} h ${min % 60} min`, j);
  },
  async busy(me, b) {
    if (!isDay(b.day) || b.day < today()) throw new Refused('Choose a day from today on.');
    const hours = Array.isArray(b.hours) ? [...new Set(b.hours)].filter((h): h is number => int(h, 0, 23) !== null) : [];
    const id = me.partner!.id;
    ok(await db.from('partner_busy').delete().eq('partner_id', id).eq('source', 'app').eq('day', b.day).select('day'));
    if (hours.length) ok(await db.from('partner_busy').insert(hours.map((h) => ({ partner_id: id, day: b.day, start_min: h * 60, end_min: h * 60 + 60, source: 'app' }))).select('day'));
  },
  async pause(me, b) { await db.from('partners').update({ paused: b.on === true }).eq('id', me.partner!.id); await tellOffice(`${me.partner!.name} ${b.on === true ? 'paused new jobs' : 'is taking jobs again'}`, '', undefined, b.on === true); },
  async calendar(me, b) {
    const url = text(b.url, 500) || null, id = me.partner!.id;
    if (url && !/^https:\/\/calendar\.google\.com\/calendar\/ical\/[^\s?#]+\.ics$/.test(url)) throw new Refused('Paste the "Secret address in iCal format" from Google Calendar. It ends with .ics');
    ok(await db.from('partners').update({ ics_url: url, ics_ok: null, ics_checked_at: null }).eq('id', id).select('id'));
    if (!url) { ok(await db.from('partner_busy').delete().eq('partner_id', id).eq('source', 'google').select('day')); return; }
    if (!(await readCalendar({ id, ics_url: url }))) throw new Refused('The address was saved, but Google Calendar did not answer. Check that the address is right.');
  },
};

async function jobById(b: Row): Promise<Row> {
  const j = (await db.from('partner_jobs').select().eq('id', int(b.id, 1, 1e9) ?? 0).maybeSingle()).data;
  if (!j) throw new Refused('The job was not found.');
  return j;
}
/** One step of a job the owner does. */
async function own(b: Row, from: string[], values: Row, what: string) {
  const me = await owner(), id = int(b.id, 1, 1e9) ?? 0;
  const rows = ok(await db.from('partner_jobs').update(values).eq('id', id).eq('partner_id', me.id).in('status', from).select('id')) as Row[];
  if (!rows.length) throw new Refused('This job has changed. The list is now up to date.', 409);
  await db.from('partner_events').insert({ job_id: id, what: `Job ${id}: ${what}` });
}
const money = (v: unknown) => (typeof v === 'number' && v > 0 && v < 100_000 ? Math.round(v * 100) / 100 : null);
const officeActions: Record<string, (me: Me, b: Row) => Promise<unknown>> = {
  async save(_me, b) {
    const x = (b.job ?? {}) as Row;
    if (!isDay(x.day)) throw new Refused('Check the date.');
    const values: Row = {
      day: x.day, start_min: int(x.start_min, 0, 1439), work_min: int(x.work_min, 30, 1440) ?? 120, movers: int(x.movers, 0, 3) ?? 2,
      pay_type: x.pay_type === 'fixed' ? 'fixed' : 'hour', pay: money(x.pay), customer_rate: money(x.customer_rate), partner_id: int(x.partner_id, 1, 1e9),
      from_address: text(x.from_address, 300), from_access: text(x.from_access, 80), to_address: text(x.to_address, 300), to_access: text(x.to_access, 80),
      items: text(x.items, 2000), note: text(x.note, 1000), office_note: text(x.office_note, 2000), customer_name: text(x.customer_name, 120), customer_phone: text(x.customer_phone, 40),
    };
    if (values.pay === null) values.pay_type = null;
    if (!values.from_address || !values.to_address) throw new Refused('Fill in both addresses.');
    if (!x.id) return { id: (ok(await db.from('partner_jobs').insert(values).select('id').single()) as Row).id };
    const old = await jobById(x);
    if (['done', 'cancelled'].includes(old.status)) {
      ok(await db.from('partner_jobs').update({ office_note: values.office_note, worked_min: int(x.worked_min, 0, 6000) ?? old.worked_min }).eq('id', old.id).select('id'));
      return { id: old.id };
    }
    if (!['review', 'declined'].includes(old.status) && values.partner_id !== old.partner_id) throw new Refused('Take the job back first, then change the partner.');
    ok(await db.from('partner_jobs').update(values).eq('id', old.id).eq('status', old.status).select('id'));
    const seen = ['day', 'start_min', 'movers', 'from_address', 'from_access', 'to_address', 'to_access', 'items', 'note'];
    if (['new', 'accepted', 'way', 'working'].includes(old.status) && (seen.some((k) => values[k] !== old[k]) || fixedPrice(values) !== fixedPrice(old)))
      await tellPartner(await partnerOf(old.partner_id), `MoveX job ${old.id} has changed`, `${short(values)}\n${when(values)}\nPlease check the job in the app.`);
    return { id: old.id };
  },
  async send(_me, b) { const j = await jobById(b); await send(j, await partnerOf(int(b.to, 1, 1e9) ?? j.partner_id)); },
  async take(_me, b) {
    const me = await owner(), id = int(b.id, 1, 1e9) ?? 0, j = await jobById(b);
    const rows = ok(await db.from('partner_jobs').update({ status: 'accepted', partner_id: me.id, sent_at: null, answered_at: new Date().toISOString(), ...(j.pay_type === 'hour' ? { pay_type: null, pay: null } : {}) })
      .eq('id', id).in('status', ['review', 'declined']).select('id')) as Row[];
    if (!rows.length) throw new Refused('This job has changed. The list is now up to date.', 409);
    await db.from('partner_events').insert({ job_id: id, what: `Job ${id}: you took it` });
  },
  async release(_me, b) { await own(b, ['accepted', 'way'], { status: 'review', partner_id: null, answered_at: null }, 'waiting for a partner'); },
  async way(_me, b) { await own(b, ['accepted'], { status: 'way' }, 'you are on the way'); },
  async start(_me, b) { await own(b, ['accepted', 'way'], { status: 'working', work_start: new Date().toISOString() }, 'you started work'); },
  async finish(_me, b) {
    const j = await jobById(b), min = Math.min(6000, Math.max(0, Math.round((Date.now() - Date.parse(j.work_start ?? new Date().toISOString())) / 60_000)));
    await own(b, ['working'], { status: 'done', work_end: new Date().toISOString(), worked_min: min, km: int(b.km, 1, 2_000_000) }, `finished, working time ${Math.floor(min / 60)} h ${min % 60} min`);
  },
  async recall(_me, b) {
    const j = await jobById(b);
    const r = ok(await db.from('partner_jobs').update({ status: 'review', sent_at: null, answered_at: null }).eq('id', j.id).in('status', ['new', 'accepted', 'way']).select('id')) as Row[];
    if (!r.length) throw new Refused('This job cannot be taken back any more.');
    await tellPartner(await partnerOf(j.partner_id), `MoveX job ${j.id} was taken back`, `${short(j)}, ${when(j)}\nYou do not need to do this job.`);
  },
  async cancel(_me, b) {
    const j = await jobById(b);
    const r = ok(await db.from('partner_jobs').update({ status: 'cancelled' }).eq('id', j.id).not('status', 'in', '(done,cancelled)').select('id')) as Row[];
    if (r.length && ['new', 'accepted', 'way', 'working'].includes(j.status)) await tellPartner(await partnerOf(j.partner_id), `MoveX job ${j.id} is cancelled`, `${short(j)}, ${when(j)}`);
  },
  async partner(_me, b) {
    const x = (b.partner ?? {}) as Row, id = int(x.id, 1, 1e9), mail = text(x.email, 254).toLowerCase(), name = text(x.name, 80);
    if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new Refused('Check the name and email.');
    const values: Row = { name, area: ['tampere', 'capital', 'oulu', 'jyvaskyla', 'turku'].includes(x.area) ? x.area : 'capital', auto_send: x.auto_send === true };
    for (const k of ['rate_0', 'rate_1', 'rate_2', 'rate_2_weekend', 'rate_3']) values[k] = money(x[k]);
    for (const k of ['traficom_ok', 'insurance_ok']) if (typeof x[k] === 'boolean') values[k] = x[k];
    if (typeof x.business_id === 'string') {
      const y = text(x.business_id, 20);
      if (y && !/^\d{7}-\d$/.test(y)) throw new Refused('Check the business ID. It looks like 1234567-8.');
      values.business_id = y || null;
    }
    if (id) {
      const old = await partnerOf(id);
      if (!old.user_id) values.email = mail; // after the login exists, its email stays
      ok(await db.from('partners').update(values).eq('id', id).select('id'));
    } else {
      const r = await db.from('partners').insert({ ...values, email: mail });
      if (r.error) throw new Refused('This email is already in use.');
    }
  },
  async invite(_me, b) { const p = await partnerOf(int(b.id, 1, 1e9)); return { url: await newLink({ partner_id: p.id }, 72), name: p.name, again: !!p.user_id }; },
};

const shared: Record<string, (me: Me, b: Row) => Promise<unknown>> = {
  async push(me, b) {
    const s = (b.sub ?? {}) as Row; let host = '';
    try { const u = new URL(s.endpoint); if (u.protocol === 'https:' && !u.port) host = u.hostname; } catch { /* refused below */ }
    if (!PUSH_HOSTS.test(host) || typeof s.p256dh !== 'string' || typeof s.auth !== 'string' || s.p256dh.length > 200 || s.auth.length > 100) throw new Refused('Notifications do not work in this browser.');
    ok(await db.from('partner_push').upsert({ endpoint: s.endpoint, user_id: me.id, p256dh: s.p256dh, auth: s.auth }).select('user_id'));
    await push(me.id, 'Notifications are on', 'You get a message here when something happens.');
  },
};

export async function handle(request: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'POST') return reply({ error: 'Not allowed' }, 405);
  try {
    const raw = await request.text();
    if (raw.length > 20_000) throw new Refused('Too long.', 413);
    let b: Row; try { b = JSON.parse(raw); } catch { throw new Refused('Bad request.'); }
    const a = typeof b?.do === 'string' ? b.do : '';
    if (a === 'tick') {
      const key = await secret('cron');
      if (!key || (await sha(request.headers.get('x-cron') ?? '')) !== (await sha(key))) throw new Refused('Not allowed', 403);
      await tick();
      return reply({ ok: true });
    }
    if (Object.hasOwn(open, a)) return reply((await open[a](b)) ?? {});
    const me = await whoIs(request);
    if (a === 'state') return reply(await state(me));
    const list = Object.hasOwn(shared, a) ? shared : me.admin && Object.hasOwn(officeActions, a) ? officeActions : me.partner && Object.hasOwn(partnerActions, a) ? partnerActions : null;
    if (!list) throw new Refused('Not allowed', 403);
    const out = await list[a](me, b);
    return reply({ ...(out ?? {}), state: await state(me) });
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    console.error('Partner app failed.', e instanceof Error ? e.message : '');
    return reply({ error: 'Something went wrong. Try again in a moment.' }, 500);
  }
}
Deno.serve(handle);
