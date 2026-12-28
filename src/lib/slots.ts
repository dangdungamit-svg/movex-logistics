// How long a job keeps a crew busy, and which start times are still free in each area.
// The customer never sees the estimate. It only decides which times can be chosen.
export interface Job { what: number; m2: number; boxes: number; fix: boolean; movers: number | null; floors: { floor: number; lift: string }[] }
export type Busy = [number, number][]; // minutes from midnight
export type Area = 'tampere' | 'capital';

// Jobs that can run at the same time in one area.
export const CREWS: Record<Area, number> = { tampere: 1, capital: 1 };
const GAP = 30; // to reach the next customer, or if the job runs a little late
// Home size in m² → minutes for two movers, driving inside the city included.
const SIZE: [number, number][] = [[15, 60], [20, 90], [30, 120], [45, 150], [60, 195], [80, 255], [100, 330], [130, 420]];
const CREW_SPEED: Record<number, number> = { 0: 1.2, 1: 1.4, 2: 1, 3: 0.8 };

function sizeMinutes(m2: number) {
  if (m2 <= SIZE[0][0]) return SIZE[0][1];
  for (let n = 1; n < SIZE.length; n++) {
    const [a, x] = SIZE[n - 1], [b, y] = SIZE[n];
    if (m2 <= b) return x + ((m2 - a) / (b - a)) * (y - x);
  }
  return SIZE[SIZE.length - 1][1];
}

/** Working time in minutes, rounded up to the next half hour. */
export function workMinutes(j: Job) {
  let min = j.what === 1 ? 60 : j.m2 > 0 ? sizeMinutes(j.m2) : 150;
  for (const { floor, lift } of j.floors) if (lift === 'n' && floor > 1) min += Math.min(45, (floor - 1) * 15);
  if (j.what !== 1) min += Math.max(0, j.boxes - 25);
  if (j.fix) min += 30;
  return Math.ceil((min * (CREW_SPEED[j.movers ?? 2] ?? 1) - 1) / 30) * 30;
}
/** Working time plus the gap before the next customer. */
export const heldMinutes = (j: Job) => workMinutes(j) + GAP;

export const START_TIMES = Array.from({ length: 21 }, (_, n) => 480 + n * 30); // 8:00–18:00
export const clock = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** True if one more job of this length fits in the area from this start time. */
export function isFree(busy: Busy, start: number, held: number, crews: number) {
  const end = start + held, hits = busy.filter(([a, b]) => a < end && b > start);
  return [start, ...hits.map(([a]) => a).filter((a) => a > start)].every((x) => hits.filter(([a, b]) => a <= x && b > x).length < crews);
}

// Only made-up times for the preview. Without them every time is open, as today.
const DEMO: Record<string, Partial<Record<Area, Busy>>> = import.meta.env?.VITE_SLOT_DEMO ? { '2027-01-20': { tampere: [[600, 750]] } } : {};
export const busyTimes = (area: Area | null, day: string): Busy => (area && DEMO[day]?.[area]) || [];
