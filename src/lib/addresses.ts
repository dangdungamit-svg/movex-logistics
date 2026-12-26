import { exactPlace, loadPlaces, plain, searchPlaces, TOP, type Place } from '@/lib/places';

// Every street in Finland, split into small files by the first two letters and served from our own site.
// Built by ops/addresses/build.py from Syke's open building addresses (CC BY 4.0). Nothing the customer types leaves the browser.
interface Code { code: string; odd: [number, number] | null; even: [number, number] | null }
export interface Address extends Place { street?: string; codes?: Code[] }
export interface Hit { place: Address; title: string; note: string; text: string }
interface Street { street: string; key: string; city: string; codes: Code[] }

let towns: string[] = [];
let known = new Set<string>();
const files = new Map<string, Street[]>();
const pending = new Map<string, Promise<void>>();

const fileKey = (text: string) => plain(text).replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2);
const range = (x: string): [number, number] | null => (x ? (x.split('-').map(Number) as [number, number]) : null);
const read = async (name: string) => { const r = await fetch(`/addr/${name}.txt`); if (!r.ok) throw new Error(`addr ${name} ${r.status}`); return r.text(); };

let index: Promise<void> | null = null;
const loadIndex = () => (index ??= read('index').then((x) => { const [a, b] = x.split('\n'); towns = a.split('|'); known = new Set(b.split(' ')); }).catch((e) => { index = null; throw e; }));

export async function loadAddresses(text: string): Promise<void> {
  await Promise.all([loadPlaces(), loadIndex().catch(() => undefined)]);
  const k = fileKey(text);
  if (k.length < 2 || files.has(k) || !known.has(k)) return;
  if (!pending.has(k)) pending.set(k, read(k).then((body) => {
    files.set(k, body.split('\n').map((line) => {
      const [street, m, codes] = line.split('|');
      return { street, key: plain(street), city: towns[Number(m)], codes: codes.split(',').map((c) => { const [code, odd, even] = c.split(':'); return { code, odd: range(odd), even: range(even) }; }) };
    }));
  }).finally(() => pending.delete(k)));
  await pending.get(k);
}

// "Insinöörinkatu 60 A 23, Tampere" → street, house number with stair and flat, town
function split(text: string) {
  const [head, ...rest] = text.split(',');
  const m = head.match(/^(\D*?)\s*(\d.*)?$/);
  let nr = (m?.[2] ?? '').trim(), tail = rest.join(' ').trim();
  // "Insinöörinkatu 60 Tampere": a word of three letters or more after the number is the town.
  const t = nr.match(/^(\d.*?)\s+(\p{L}{3,}.*)$/u);
  if (t && !tail) { nr = t[1]; tail = t[2]; }
  return { street: (m?.[1] ?? head).trim(), nr, tail: tail.replace(/\b\d{5}\b/, '').trim(), code: rest.join(' ').match(/\b\d{5}\b/)?.[0] };
}

// Postal codes of a street where this house number exists. All of them if there is no number yet.
function covering(codes: Code[], nr: string): Code[] {
  const n = parseInt(nr, 10);
  return n ? codes.filter((c) => { const r = n % 2 ? c.odd : c.even; return r && n >= r[0] && n <= r[1]; }) : codes;
}
function codesFor(codes: Code[], nr: string): Code[] { const hit = covering(codes, nr); return hit.length ? hit : codes; }

const full = (street: string, nr: string, codes: Code[], city: string) => `${street}${nr ? ` ${nr}` : ''}, ${codes.length === 1 ? `${codes[0].code} ` : ''}${city}`;
const streetHit = (s: Street, nr: string, codes: Code[]): Hit => {
  const title = `${s.street}${nr ? ` ${nr}` : ''}`, shown = codes.length < 3 ? codes.map((c) => c.code).join(', ') : `${codes[0].code}–${codes[codes.length - 1].code}`;
  const text = full(s.street, nr, codes, s.city);
  return { place: { name: s.street, city: s.city, label: text, street: s.street, codes: nr ? codes : s.codes }, title, note: `${shown} ${s.city}`, text };
};

function streets(text: string): { s: Street; score: number }[] {
  const { street, nr, tail, code } = split(text), q = plain(street), town = plain(tail);
  const rows = files.get(fileKey(street));
  if (!rows || q.length < 2) return [];
  const rank = (s: Street) => { const i = TOP.indexOf(s.city); return i < 0 ? 50 : i; };
  return rows.flatMap((s) => {
    if (town && !plain(s.city).startsWith(town)) return [];
    if (code && !s.codes.some((c) => c.code === code)) return [];
    const base = s.key === q ? 0 : s.key.startsWith(q) ? 1000 : !tail && `${s.key} ${plain(s.city)}`.startsWith(q) ? 0 : -1;
    return base < 0 ? [] : [{ s, score: base + (covering(s.codes, nr).length ? 0 : 300) + rank(s) * 4 + Math.min(s.key.length, 40) / 10 }];
  }).sort((a, b) => a.score - b.score || a.s.city.localeCompare(b.s.city, 'fi'));
}

export function searchAddresses(text: string): Hit[] {
  if (text.trim().length < 2) return [];
  const { nr } = split(text);
  const digits = /^\s*\d{2,5}\s*$/.test(text), q = plain(text);
  const cities = !digits && (nr || text.includes(',')) ? [] : searchPlaces(text).filter((p) => digits || plain(p.label).startsWith(q)).slice(0, digits ? 6 : 3).map((p) => ({ place: p, title: p.name, note: p.name === p.city ? '' : p.city, text: p.label }));
  const found = streets(text).slice(0, 8).flatMap(({ s }) => { const c = codesFor(s.codes, nr); return nr && c.length < 4 && covering(s.codes, nr).length ? c.map((x) => streetHit(s, nr, [x])) : [streetHit(s, nr, c)]; });
  return [...cities, ...found].slice(0, 8);
}

// What the text means without a choice from the list: the only street of that name, or a street we do not know with a town after it.
export function exactAddress(text: string): { place: Address; text: string } | null {
  if (!text.trim()) return null;
  const { nr } = split(text), hits = streets(text).filter((h) => h.score < 1000);
  if (hits.length === 1) { const s = hits[0].s, h = streetHit(s, nr, codesFor(s.codes, nr)); return { place: h.place, text: h.text }; }
  const p = exactPlace(text);
  return p && { place: p, text: plain(text) === plain(p.name) ? p.label : text.trim() };
}

// The number the customer added after choosing a street, or null if the text is no longer that street.
export function numberIn(place: Address, text: string): string | null {
  if (!place.street || !text.startsWith(place.street)) return null;
  const rest = text.slice(place.street.length), [nr, ...tail] = rest.split(',');
  if (/^\p{L}/u.test(rest) || (tail.length && !tail.join(',').trim().endsWith(place.city))) return null;
  return nr.trim();
}
export const codeNote = (p: Address, nr: string) => { const c = codesFor(p.codes ?? [], nr); return `${c.length === 1 ? `${c[0].code} ` : ''}${p.city}`; };
export const fullText = (p: Address, nr: string) => full(p.street!, nr, codesFor(p.codes ?? [], nr), p.city);
// A street without a house number. A town alone is fine: the new address may not be known yet.
export const needsNumber = (p: Address, text: string) => !/\d/.test(text.replace(/\b\d{5}\b/, '')) && (!!p.street || ![p.label, p.city, p.name].some((x) => plain(x) === plain(text)));
