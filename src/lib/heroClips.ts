// Homepage background videos (public/hero). The clip follows holidays, then snowfall, then the season,
// and changes every two days. Footage: Pexels licence.
const SEASONS: Record<'winter' | 'spring' | 'summer' | 'autumn', string[]> = {
  winter: ['snow-aerial', 'loading', 'snow-road', 'snow-van'],
  spring: ['road', 'movers', 'lake', 'loading'],
  summer: ['lake', 'movers', 'road', 'loading'],
  autumn: ['autumn-city', 'movers', 'autumn-road', 'loading'],
};
const SNOW = ['snow-van', 'snow-road', 'snow-aerial'];

/** Month, day and a running day number in Finnish time. */
export function finnishDay(now: Date) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki' }).format(now).split('-').map(Number);
  return { m, d, n: Math.floor(Date.UTC(y, m - 1, d) / 864e5) };
}

export function pickClip(now: Date, snow = false): string {
  const { m, d, n } = finnishDay(now);
  if (m === 12 && d >= 20 && d <= 26) return 'christmas';
  if ((m === 12 && d >= 30) || (m === 1 && d === 1)) return 'newyear';
  const turn = Math.floor(n / 2);
  if (snow) return SNOW[turn % SNOW.length];
  const season = m === 12 || m <= 3 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
  return SEASONS[season][turn % 4];
}

/** Asks our own server if snow is forecast. Only in the snow months, and never waits longer than a second. */
export async function snowExpected(now: Date): Promise<boolean> {
  const { m } = finnishDay(now);
  if (m > 4 && m < 10) return false;
  try {
    const r = await fetch('/api/snow', { signal: AbortSignal.timeout(1000) });
    return r.ok && (await r.json()).snow === true;
  } catch { return false; }
}
