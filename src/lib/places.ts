// A place the customer has picked. `city` is the municipality, used to tell a local move from a long one.
export interface Place { name: string; city: string; label: string }
interface Row extends Place { key: string; codes: string }

export const plain = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s,]+/g, ' ').trim();
export const TOP = ['Helsinki', 'Tampere', 'Espoo', 'Vantaa', 'Turku', 'Oulu', 'Jyväskylä', 'Lahti', 'Kuopio', 'Pori'];
let rows: Row[] | null = null;
let loading: Promise<Row[]> | null = null;
export const placesReady = () => !!rows;

// The list (all 308 municipalities and over 2 000 villages and districts) loads only when a city field is used.
export const loadPlaces = () => (loading ??= import('@/lib/finnishPlaces').then(({ MUNICIPALITIES, PLACES }) => {
  rows = PLACES.split(';').map((line) => {
    const [n, m, codes] = line.split('|');
    const city = MUNICIPALITIES[Number(m)];
    const name = n || city;
    return { name, city, label: n ? `${n}, ${city}` : city, key: plain(name), codes };
  });
  return rows;
}).catch((e) => { loading = null; throw e; }));

// Someone typed a whole address, "Hallamäentie 12, Akaa" or "Hämeenkatu 5 Tampere": the city is the last part.
function cityPart(text: string): string | null {
  const v = text.trim(), comma = v.split(',').map((x) => x.trim()).filter(Boolean);
  if (comma.length > 1) return comma[comma.length - 1];
  const words = v.split(/\s+/);
  return words.length > 1 && words[words.length - 1].length > 2 && !/\d/.test(words[words.length - 1]) ? words[words.length - 1] : null;
}

export function searchPlaces(text: string): Place[] {
  const found = find(text), city = found.length ? null : cityPart(text);
  return city ? find(city) : found;
}

function find(text: string): Place[] {
  if (!rows) return [];
  // "33720 Tampere" and "Hervanta, Tampere" both work.
  const q = plain(text.replace(/\b\d{5}\b/, (c) => (plain(text) === c ? c : '')));
  if (q.length < 1) return [];
  const digits = /^\d{2,5}$/.test(q);
  const score = (r: Row) => {
    if (digits) return r.codes.split(' ').some((c) => c.startsWith(q)) ? 3 : -1;
    const full = plain(r.label), top = TOP.indexOf(r.name), own = r.name === r.city;
    let s = -1;
    if (full === q) s = 0;
    else if (r.key === q) s = own ? 0 : 1;
    else if (r.key.startsWith(q)) s = 4;
    else if (full.startsWith(q)) s = 5;
    else if (r.key.split(/[ -]/).some((w) => w.startsWith(q))) s = 8;
    if (s < 0) return s;
    return s + (own ? (top >= 0 ? 0 : 0.5) : TOP.includes(r.city) ? 1.2 : 2) + (top >= 0 ? top / 100 : 0.2);
  };
  return rows.map((r) => [score(r), r] as const).filter(([s]) => s >= 0)
    .sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length || a[1].label.localeCompare(b[1].label, 'fi')).slice(0, 7).map(([, r]) => r);
}

// The place the text names without doubt, or null: the customer must choose if several towns share the name.
export function exactPlace(text: string): Place | null {
  const city = cityPart(text);
  return exact(text) ?? (city ? exact(city) : null);
}

function exact(text: string): Place | null {
  if (!rows || !text.trim()) return null;
  const q = plain(text.replace(/\b\d{5}\b/, ''));
  const code = text.trim().match(/^\d{5}$/)?.[0];
  const hits = code ? rows.filter((r) => r.codes.split(' ').includes(code)) : rows.filter((r) => plain(r.label) === q);
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) return hits.find((r) => r.name === r.city) ?? null;
  const named = rows.filter((r) => r.key === q);
  return named.find((r) => r.name === r.city) ?? (named.length === 1 ? named[0] : null);
}
