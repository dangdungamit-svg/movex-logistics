// Used by the booking form and by the server, so both always agree.
// How long a job keeps a crew busy, and which start times are still free in each area.
// The customer never sees the estimate. It only decides which times can be chosen.
export interface Job { what: number; items: string; m2: number; boxes: number; fix: boolean; movers: number | null; floors: { floor: number; lift: string }[] }
export type Busy = [number, number][]; // minutes from midnight
export type Area = 'tampere' | 'capital';

// Jobs that can run at the same time in one area.
export const CREWS: Record<Area, number> = { tampere: 1, capital: 1 };
const GAP = 30; // to reach the next customer. If a job runs late, the customer gets a message.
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

// Minutes for two movers to carry one item out, secure it and carry it in. The last part of a Finnish compound decides:
// "sohvapöytä" is a table and "pöytälamppu" is a lamp.
const ITEMS: [string, number][] = [
  ['piano|flyygeli', 45], ['huonekalu|furniture', 15],
  ['sohva|sofa|couch|divaani', 12],
  ['sänk|säng|bed(?!side)|pesukone|pesutorni|washing machine|dishwasher|washer|dryer|kuivausrum|jääkaap|fridge|refrigerator|pakast|freezer|(?<!aalto)uuni|liesi|kaap|kaapp|wardrobe|closet|cabinet', 10],
  ['pöy|table|desk|lipasto|drawers|dresser|hylly|shelf|shelves|bookcase|senk|sideboard|vitriini', 6],
  ['taso|stand|bench|penk|nojatuol|armchair|recliner', 5], ['patja|mattress|renka|tires|tyres', 4], ['pyör|bike|bicycle|ratta|stroller', 3],
  ['tuol|chair|jakkar|stool|lamp|valaisi|tv|televisio|näyttö|näytö|monitor|tietokone|computer|matto|matot|rug|carpet|peili|mirror|kasvi|plant|taulu|mikro|microwave|aaltouuni', 2],
];
const FIND = new RegExp(`(?:(?<![\\dx])(\\d{1,2})\\s*(?:x|kpl|pcs)?\\s+(?:\\p{L}+\\s+)??)?[\\p{L}-]*(?:${ITEMS.map(([w]) => `(${w})`).join('|')})\\p{L}*`, 'giu');
const BOXES = /(?<!\d)(\d{1,3})\s*(?:x\s*)?(?:\p{L}+\s+)??\p{L}*(?:laatik|boxes|säkk|säkin|kass|bags)/giu;

/** Minutes for the listed items and boxes, or 0 if nothing in the text is recognised. */
export function itemMinutes(text: string, boxes: number) {
  let min = 0;
  for (const m of text.matchAll(FIND)) {
    const kind = m.slice(2).findIndex((x) => x !== undefined), one = ITEMS[kind][1];
    min += one * (one === 4 || one === 15 ? 1 : Math.min(20, Number(m[1]) || 1)); // tyres are one set
  }
  const n = boxes || [...text.matchAll(BOXES)].reduce((a, m) => a + Number(m[1]), 0);
  return min || n ? 25 + min + n * 1.2 : 0;
}

/** Working time in minutes, rounded up to the next half hour. */
export function workMinutes(j: Job) {
  // The listed items and boxes decide. The size of the home is used only if nothing in the list is recognised.
  // Before anything is written, a short job is assumed, so no time looks closed without a reason.
  let min = itemMinutes(j.items, j.boxes) || (j.what === 1 ? 60 : j.m2 > 0 ? sizeMinutes(j.m2) : j.items.trim() ? 150 : 60);
  min = Math.max(min, 45);
  for (const { floor, lift } of j.floors) if (lift === 'n' && floor > 1) min += Math.min(45, (floor - 1) * 15);
  if (j.fix) min += 30;
  return Math.ceil((min * (CREW_SPEED[j.movers ?? 2] ?? 1) - 1) / 30) * 30;
}

export const START_TIMES = Array.from({ length: 31 }, (_, n) => 420 + n * 30); // 7:00–22:00
export const clock = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** True if one more job of this length fits in the area from this start time, with the gap kept before and after it. */
export function isFree(busy: Busy, start: number, work: number, crews: number) {
  const end = start + work + GAP, hits = busy.map(([a, b]): [number, number] => [a, b + GAP]).filter(([a, b]) => a < end && b > start);
  return [start, ...hits.map(([a]) => a).filter((a) => a > start)].every((x) => hits.filter(([a, b]) => a <= x && b > x).length < crews);
}

const CAPITAL = /helsinki|helsingfors|espoo|esbo|vantaa|vanda|kauniainen|kerava|tuusula|järvenpää|sipoo|kirkkonummi|nurmijärvi/i;
const TAMPERE = /tampere|tammerfors|pirkkala|nokia|ylöjärvi|lempäälä|kangasala|akaa|toijala|valkeakoski|vesilahti|orivesi|pälkäne|sastamala|hämeenkyrö|ikaalinen|parkano|kihniö|mänttä|vilppula|virrat|ruovesi|juupajoki|urjala|punkalaidun|sääksjärvi/i;
/** The area whose crew does a job that starts at this address, or null if it is somewhere else. */
export function areaOf(address: string): Area | null {
  // The town is last in an address, and a street can carry another town's name: "Helsingintie 5, Tampere".
  const last = (x: RegExp) => Math.max(-1, ...[...address.matchAll(new RegExp(`(?<!\\p{L})(?:${x.source})(?!\\p{L})`, 'giu'))].map((m) => m.index));
  const c = last(CAPITAL), t = last(TAMPERE);
  return c < 0 && t < 0 ? null : c > t ? 'capital' : 'tampere';
}
