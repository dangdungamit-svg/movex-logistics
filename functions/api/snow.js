// Is snow forecast in Tampere within the next 24 hours? The homepage uses the answer to pick its background video.
// Source: Finnish Meteorological Institute open data (CC BY 4.0). No visitor data is sent there.
const URL_FMI = 'https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature&storedquery_id=fmi::forecast::harmonie::surface::point::simple&place=tampere&parameters=WeatherSymbol3&timestep=180';

export async function onRequestGet() {
  let snow = false;
  let ok = false;
  try {
    const r = await fetch(URL_FMI, { cf: { cacheTtl: 3600, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const xml = await r.text();
      const values = [...xml.matchAll(/ParameterValue>([\d.]+)</g)].map((m) => Number(m[1]));
      ok = values.length > 0;
      // Symbols 41–43 are snow showers and 51–53 snowfall. The first 8 steps are 24 hours.
      snow = values.slice(0, 8).some((v) => (v >= 41 && v <= 43) || (v >= 51 && v <= 53));
    }
  } catch { /* no forecast: the season decides */ }
  return Response.json({ snow, ok }, { headers: { 'Cache-Control': `public, max-age=${ok ? 1800 : 60}`, 'X-Robots-Tag': 'noindex' } });
}
