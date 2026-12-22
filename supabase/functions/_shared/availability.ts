// Booked times from the owner's Google Calendar (private iCal address in the CALENDAR_ICS_URL secret)
// plus website bookings from the last 24 hours that may not be in the calendar yet.
// Only start and end times ever leave this file, never titles, names or addresses.
import ICAL from 'npm:ical.js@2.1.0';

export type Busy = Record<string, [number, number][]>;
// Keep these the same as in src/lib/slots.ts.
export const JOB = { local: 180, far: 360 };
const OPEN = 7 * 60, CLOSE = 21 * 60, TRAVEL = 60;
const DAYS = 180, SHORTEST_MIN = 31; // shorter entries are reminders, not work
const DAY = 86_400_000;

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function helsinki(ms: number) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
const add = (busy: Busy, day: string, a: number, b: number) => { if (b > a) (busy[day] ??= []).push([a, b]); };

export function busyFromIcs(ics: string, now = Date.now()): Busy {
  const root = new ICAL.Component(ICAL.parse(ics));
  for (const tz of root.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(tz);
  const from = now - DAY, to = now + DAYS * DAY;
  const busy: Busy = {};
  const put = (start: ICAL.Time, end: ICAL.Time, item: ICAL.Event) => {
    const c = item.component;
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

async function calendar(fresh: boolean): Promise<Busy> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.busy;
  const url = env('CALENDAR_ICS_URL');
  if (!url) throw new Error('CALENDAR_ICS_URL is not set');
  if (!url.startsWith('https://calendar.google.com/calendar/ical/')) throw new Error('CALENDAR_ICS_URL is not a Google iCal address');
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`calendar answered ${res.status}`); // never log the address
  const busy = busyFromIcs(await res.text());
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
    add(busy, h.day, hh * 60 + mm, hh * 60 + mm + JOB.local);
  }
  return busy;
}

export function slotFree(busy: Busy, day: string, time: string, job: number): boolean {
  const [hh, mm] = time.split(':').map(Number);
  const m = hh * 60 + mm, now = helsinki(Date.now());
  if (day < now.day || (day === now.day && m <= now.min) || m < OPEN || m + job > CLOSE) return false;
  return !(busy[day] ?? []).some(([a, b]) => m - TRAVEL < b && m + job + TRAVEL > a);
}
