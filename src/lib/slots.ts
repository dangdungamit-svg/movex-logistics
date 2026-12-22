// Start times a customer can book. Times are minutes from midnight in Helsinki.
// Keep JOB, TRAVEL, OPEN and CLOSE the same as in supabase/functions/_shared/availability.ts.
export type Busy = Record<string, [number, number][]>;
export const JOB = { local: 180, far: 360 };
const OPEN = 7 * 60, CLOSE = 21 * 60, TRAVEL = 60, NOTICE = 180;

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function helsinkiNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
export const today = () => helsinkiNow().day;

export function slotsFor(date: string, job: number, busy: Busy) {
  const now = helsinkiNow();
  const first = date === now.day ? now.min + NOTICE : 0;
  const out: { v: string; free: boolean }[] = [];
  for (let m = OPEN; m + job <= CLOSE; m += 60) {
    const taken = (busy[date] ?? []).some(([a, b]) => m - TRAVEL < b && m + job + TRAVEL > a);
    out.push({ v: hhmm(m), free: date >= now.day && m >= first && !taken });
  }
  return out;
}

export function nextFree(date: string, job: number, busy: Busy) {
  const d = new Date(`${date}T12:00:00Z`);
  for (let n = 0; n < 60; n++) {
    d.setUTCDate(d.getUTCDate() + 1);
    const day = d.toISOString().slice(0, 10);
    if (slotsFor(day, job, busy).some((x) => x.free)) return day;
  }
  return null;
}
