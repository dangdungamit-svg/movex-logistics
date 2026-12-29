// Booked times from the owner's Google Calendar (private iCal address in the CALENDAR_ICS_URL secret)
// plus website bookings from the last 24 hours that may not be in the calendar yet.
// Only start and end times ever leave this file, never titles, names or addresses.
import ICAL from 'npm:ical.js@2.1.0';
import { areaOf, workMinutes, type Area, type Job } from './jobtime.ts';

export type Busy = Record<string, [number, number][]>;
const JOB_MIN = 180;
const DAYS = 180, SHORTEST_MIN = 31; // shorter entries are reminders, not work
const DAY = 86_400_000;

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function helsinki(ms: number) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
const add = (busy: Busy, day: string, a: number, b: number) => { if (b > a) (busy[day] ??= []).push([a, b]); };

export function busyFromIcs(ics: string, now = Date.now(), only?: (e: ICAL.Event) => boolean, seen?: (e: ICAL.Event, day: string) => void): Busy {
  const root = new ICAL.Component(ICAL.parse(ics));
  for (const tz of root.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(tz);
  const from = now - DAY, to = now + DAYS * DAY;
  const busy: Busy = {};
  const put = (start: ICAL.Time, end: ICAL.Time, item: ICAL.Event) => {
    const c = item.component;
    if (only && !only(item)) return;
    if (seen) seen(item, start.isDate ? start.toString().slice(0, 10) : helsinki(start.toUnixTime() * 1000).day);
    if (start.isDate || c.getFirstPropertyValue('transp') === 'TRANSPARENT' || c.getFirstPropertyValue('status') === 'CANCELLED') return;
    const a = start.toUnixTime() * 1000, b = end.toUnixTime() * 1000;
    if (b <= from || a >= to || b - a < SHORTEST_MIN * 60_000) return;
    // Split at midnight, so every day only holds its own part.
    let x = helsinki(a); const z = helsinki(b); let t = a;
    while (x.day < z.day) { add(busy, x.day, x.min, 1440); t += DAY; x = { day: helsinki(t).day, min: 0 }; }
    add(busy, z.day, x.min, z.min);
  };
  const events = root.getAllSubcomponents('vevent').map((c) => new ICAL.Event(c));
  const masters = new Map(events.filter((e) => !e.isRecurrenceException()).map((e) => [e.uid, e]));
  for (const e of events) {
    if (!e.isRecurrenceException()) continue;
    const m = masters.get(e.uid);
    if (m) m.relateException(e); else put(e.startDate, e.endDate, e);
  }
  for (const e of masters.values()) {
    if (!e.isRecurring()) { put(e.startDate, e.endDate, e); continue; }
    const it = e.iterator();
    for (let n = 0, next = it.next(); next && n < 5000; next = it.next(), n++) {
      if (next.toUnixTime() * 1000 >= to) break;
      const o = e.getOccurrenceDetails(next);
      put(o.startDate, o.endDate, o.item);
    }
  }
  return busy;
}

const env = (name: string) => Deno.env.get(name)?.trim();
let cache: { at: number; busy: Busy } | null = null;

async function calendarText(): Promise<string> {
  const url = env('CALENDAR_ICS_URL');
  if (!url) throw new Error('CALENDAR_ICS_URL is not set');
  if (!url.startsWith('https://calendar.google.com/calendar/ical/')) throw new Error('CALENDAR_ICS_URL is not a Google iCal address');
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`calendar answered ${res.status}`); // never log the address
  return await res.text();
}

async function calendar(fresh: boolean): Promise<Busy> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.busy;
  const busy = busyFromIcs(await calendarText());
  cache = { at: Date.now(), busy };
  return busy;
}

async function holds(): Promise<{ day: string; time: string }[]> {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('database is not configured');
  const res = await fetch(`${url}/rest/v1/rpc/recent_booking_times`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`booking times answered ${res.status}`);
  return await res.json();
}

export async function getBusy(fresh = false): Promise<Busy> {
  const [cal, recent] = await Promise.all([calendar(fresh), holds()]);
  const busy: Busy = structuredClone(cal);
  for (const h of recent) {
    const [hh, mm] = h.time.split(':').map(Number);
    add(busy, h.day, hh * 60 + mm, hh * 60 + mm + JOB_MIN);
  }
  return busy;
}

// What the owner already has on that part of the day, e.g. "15:00–23:00". Only for the owner's email.
const PARTS: Record<string, [number, number]> = { '09:00': [360, 720], '13:00': [720, 1020], '17:00': [1020, 1320] };
export function alreadyBooked(busy: Busy, day: string, time: string | null): string {
  const [from, to] = (time && PARTS[time]) || [360, 1320];
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return (busy[day] ?? []).filter(([a, b]) => a < to && b > from).sort((x, y) => x[0] - y[0]).map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`).join(', ');
}

// ---- Times shown in the booking form: MoveX jobs only, separately for each area ----
export type AreaBusy = Record<Area, Record<string, [number, number][]>>;
export interface Hold { day: string; time: string; pickup: string | null; destination: string | null; items: string | null; message: string | null; movers: number | null; phone: string | null }
const digits = (x: string) => x.replace(/\D/g, '').slice(-7);

// The form saves size, boxes and dismantling in the message, and floors and lifts with the addresses.
export function jobOf(h: Pick<Hold, 'pickup' | 'destination' | 'items' | 'message' | 'movers'>): Job {
  const msg = h.message ?? '';
  const floor = (x: string | null) => ({ floor: Number(x?.match(/(?:kerros|floor) (?:\D{0,3})(\d+)/i)?.[1] ?? 0), lift: /ei hissiä|no lift/i.test(x ?? '') ? 'n' : '' });
  return {
    what: /^(Yksittäinen tavara|Single item)/i.test(msg) ? 1 : 0, items: h.items ?? '', movers: h.movers,
    m2: Number(msg.match(/(\d+)\s*m²/)?.[1] ?? 0), boxes: Number(msg.match(/(\d+)\s*(?:laatikkoa|boxes)/i)?.[1] ?? 0),
    fix: /purku\/kokoaminen|dismantling\/assembly/i.test(msg), floors: [floor(h.pickup), floor(h.destination)],
  };
}

const DRIVE_MIN = 180; // Tampere to a pickup in the capital area, with some margin
// The delivery address in a calendar entry: its own line and the two below it, or the end of "Helsinki → Tampere" in the title.
const deliveryOf = (e: ICAL.Event) => (e.description ?? '').match(/^\W*(?:delivery|destination|to)\b.*(?:\n.+){0,2}/im)?.[0] ?? (e.summary ?? '').split('→')[1] ?? '';

export function areaBusyFrom(ics: string, recent: Hold[], now = Date.now()): AreaBusy {
  const out: AreaBusy = { tampere: {}, capital: {} };
  const known = new Set<string>();
  const isJob = (e: ICAL.Event) => /movex|apukuski/i.test(`${e.summary ?? ''}`) || /^\s*(pickup|customer)\b/im.test(e.description ?? '');
  const each = (e: ICAL.Event, day: string) => { for (const m of (e.description ?? '').matchAll(/\+?\d[\d ()-]{6,}\d/g)) known.add(`${day}|${digits(m[0])}`); };
  // A move from the capital area to Tampere is done with the Tampere van, which first has to drive there.
  const toTampere = (e: ICAL.Event) => areaOf(e.location ?? '') === 'capital' && areaOf(deliveryOf(e)) === 'tampere';
  for (const area of ['tampere', 'capital'] as const) {
    const busy = busyFromIcs(ics, now, (e) => isJob(e) && areaOf(e.location ?? '') === area && !toTampere(e), each);
    for (const [day, list] of Object.entries(busy)) out[area][day] = [...list];
  }
  for (const [day, list] of Object.entries(busyFromIcs(ics, now, (e) => isJob(e) && toTampere(e)))) {
    for (const [a, b] of list) add(out.tampere, day, Math.max(0, a - DRIVE_MIN), b);
  }
  for (const h of recent) {
    // Already in the calendar: the time there has been checked by a person, so it counts instead.
    if (h.phone && known.has(`${h.day}|${digits(h.phone)}`)) continue;
    const area = areaOf(h.pickup?.replace(/\([^)]*\)\s*$/, '') ?? '');
    if (!area) continue;
    const [hh, mm] = h.time.split(':').map(Number), a = hh * 60 + mm;
    add(out[area], h.day, a, Math.min(1440, a + workMinutes(jobOf(h))));
  }
  return out;
}

async function recentHolds(): Promise<Hold[]> {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('database is not configured');
  const res = await fetch(`${url}/rest/v1/rpc/recent_booking_holds`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(4_000),
  });
  if (!res.ok) throw new Error(`booking holds answered ${res.status}`);
  return await res.json();
}

// Times when every partner of an area is busy (partner app). If this cannot be read, the form works as without it.
export interface PartnerBusy { area: Area; partner_id: number; day: string | null; start_min: number | null; end_min: number | null }
export function addPartnerBusy(out: AreaBusy, rows: PartnerBusy[]): AreaBusy {
  for (const area of ['tampere', 'capital'] as const) {
    const mine = rows.filter((r) => r.area === area), partners = new Set(mine.map((r) => r.partner_id));
    const taken = new Map<string, Set<number>>(); // "day quarter" → partners
    for (const r of mine) {
      if (!r.day || r.start_min === null || r.end_min === null) continue;
      for (let q = Math.floor(r.start_min / 15); q * 15 < r.end_min; q++) {
        const key = `${r.day} ${q}`;
        taken.set(key, (taken.get(key) ?? new Set()).add(r.partner_id));
      }
    }
    const full = [...taken].filter(([, who]) => who.size === partners.size).map(([key]) => key.split(' ')).map(([day, q]): [string, number] => [day, Number(q)])
      .sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
    for (let n = 0; n < full.length; n++) {
      const [day, first] = full[n];
      while (full[n + 1]?.[0] === day && full[n + 1][1] === full[n][1] + 1) n++;
      add(out[area], day, first * 15, (full[n][1] + 1) * 15);
    }
  }
  return out;
}

async function partnerBusy(): Promise<PartnerBusy[]> {
  try {
    const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return [];
    const res = await fetch(`${url}/rest/v1/rpc/partner_busy_times`, {
      method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(2_500),
    });
    return res.ok ? await res.json() : [];
  } catch { return []; }
}

export async function getAreaBusy(): Promise<AreaBusy> {
  const [ics, recent, partners] = await Promise.all([calendarText(), recentHolds(), partnerBusy()]);
  return addPartnerBusy(areaBusyFrom(ics, recent), partners);
}
