import { useEffect, useRef, useState, type FormEvent } from 'react';
import PlaceInput from '@/components/PlaceInput';
import { exactPlace, loadPlaces, type Place } from '@/lib/places';
import { JOB, nextFree, slotsFor, today, type Busy } from '@/lib/slots';
import { WHATSAPP_NUMBER } from '@/i18n/translations';

export type L = 'fi' | 'en';
type P = [string, string];

// Service values must match the allowed list in supabase/functions/submit-quote.
export const PACKS: { value: string; movers: number; price: number; n: P; u: P; pop?: boolean }[] = [
  { value: 'Van + Driver — €50/h, VAT included', movers: 0, price: 50, n: ['Pakettiauto + kuljettaja', 'Van + driver'], u: ['Te kannatte, me ajamme ja kiinnitämme kuorman', 'You carry, we drive and secure the load'] },
  { value: 'Van + Driver + 1 mover — €75/h, VAT included', movers: 1, price: 75, n: ['1 muuttomies + auto', '1 mover + van'], u: ['Pienet muutot ja yksittäiset huonekalut', 'Small moves and single items'] },
  { value: 'Van + Driver + 2 movers — €100/h, VAT included', movers: 2, price: 100, n: ['2 muuttomiestä + auto', '2 movers + van'], u: ['Yksiöt, kaksiot ja kolmiot', 'Studios and flats'], pop: true },
  { value: 'Van + Driver + 3 movers — €125/h, VAT included', movers: 3, price: 125, n: ['3 muuttomiestä + auto', '3 movers + van'], u: ['Talot ja raskaat tavarat', 'Houses and heavy items'] },
];
export const FIXED = 'Fixed offer — quote requested';
// Hourly prices only where the drive there is short. Everywhere else the customer gets a fixed quote.
const HOURLY = ['Tampere', 'Pirkkala', 'Nokia', 'Ylöjärvi', 'Lempäälä', 'Kangasala', 'Helsinki', 'Espoo', 'Vantaa'];

const WHAT: P[] = [['Koti', 'Home'], ['Yksittäinen tavara', 'Single item'], ['Yritys', 'Business']];

/** Thrown by onSubmit when the chosen time was booked in the meantime. */
export class SlotTaken extends Error {}

export interface Preset { pack?: string; n: number }

const showDate = (s: string) => s.split('-').reverse().map(Number).join('.');

const empty = {
  what: 0, from: '', to: '', date: '', time: '',
  a1: '', f1: '', l1: '', a2: '', f2: '', l2: '', m2: '', rooms: '', boxes: '', items: '', fix: false,
  name: '', phone: '', email: '', website: '', consent: false,
};

export default function SmartBooking({ lang, preset, busy: cal, onSubmit, onMode }: {
  lang: L; preset: Preset;
  /** Booked times from the calendar. undefined = still loading, null = could not be loaded (any time can be asked for). */
  busy?: Busy | null;
  onSubmit: (body: Record<string, unknown>, kind: 'booking' | 'quote' | 'pay') => Promise<void>;
  onMode?: (kind: 'booking' | 'quote' | 'pay' | null) => void;
}) {
  const i = lang === 'fi' ? 0 : 1;
  const t = (fi: string, en: string) => (i ? en : fi);
  const [step, setStep] = useState(1);
  const [f, setF] = useState(empty);
  const [pack, setPack] = useState<string>(PACKS[2].value);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | 'booking' | 'quote' | 'pay'>(null);
  const [places, setPlaces] = useState<{ from: Place | null; to: Place | null }>({ from: null, to: null });
  const [bad, setBad] = useState<'from' | 'to' | null>(null);
  const [minDay, setMinDay] = useState<string>();
  const card = useRef<HTMLDivElement>(null);

  // Set after mount, because the page HTML is built ahead of time.
  useEffect(() => setMinDay(today()), []);

  useEffect(() => { if (preset.n) { if (preset.pack) setPack(preset.pack); setDone(null); setStep(1); setErr(''); } }, [preset]);

  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setF((p) => ({ ...p, [k]: v }));
  const cFrom = places.from?.label ?? '';
  const cTo = places.to?.label ?? '';
  const isLocal = (a: Place | null, b: Place | null) => !!a && !!b && a.city === b.city && HOURLY.includes(a.city);
  const local = isLocal(places.from, places.to);
  const job = places.from && places.to && !local ? JOB.far : JOB.local;
  const slots = f.date ? slotsFor(f.date, job, cal ?? {}) : [];
  const anyFree = slots.some((x) => x.free);
  const timeOk = slots.some((x) => x.free && x.v === f.time);
  const free = f.date && !anyFree ? nextFree(f.date > today() ? f.date : today(), job, cal ?? {}) : null;
  const at = `${t('klo', 'at')} ${f.time}`;
  const chosen = local ? pack : FIXED;
  const pk = PACKS.find((p) => p.value === chosen);
  const isQuote = !pk;

  const go = (n: number) => {
    setErr(''); setStep(n);
    requestAnimationFrame(() => {
      const el = card.current; if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 60 || top > 260) window.scrollTo({ top: window.scrollY + top - 80, behavior: 'smooth' });
      el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    });
  };

  async function next(e: FormEvent) {
    e.preventDefault();
    if (step === 1) {
      try { await loadPlaces(); } catch { return setErr(t('Paikkakuntalista ei latautunut. Yritä uudelleen.', 'The list of towns did not load. Please try again.')); }
      const p = { from: places.from ?? exactPlace(f.from), to: places.to ?? exactPlace(f.to) };
      setPlaces(p);
      const miss = !p.from ? 'from' : !p.to ? 'to' : null;
      setBad(miss);
      if (miss) {
        document.getElementById(`sb-${miss}`)?.focus();
        return setErr(miss === 'from' ? t('Valitse lähtöpaikka listalta.', 'Please choose the pickup town from the list.') : t('Valitse määränpää listalta.', 'Please choose the destination from the list.'));
      }
      if (!f.date || f.date < today()) return setErr(t('Valitse muuttopäivä.', 'Please choose the moving date.'));
      const j = isLocal(p.from, p.to) ? JOB.local : JOB.far;
      if (cal === undefined || !slotsFor(f.date, j, cal ?? {}).some((x) => x.free && x.v === f.time)) return setErr(t('Valitse vapaa aloitusaika.', 'Please choose a free start time.'));
      return go(2);
    }
    if (step === 2) return go(3);
    if (step === 3) {
      if (!f.a1.trim() || !f.a2.trim()) return setErr(t('Lisää molemmat osoitteet.', 'Please add both addresses.'));
      if (!/\d/.test(f.f1) || !/\d/.test(f.f2)) return setErr(t('Lisää kerros molempiin osoitteisiin.', 'Please add the floor for both addresses.'));
      if ((Number(f.f1) > 1 && !f.l1) || (Number(f.f2) > 1 && !f.l2)) return setErr(t('Kerro, onko talossa hissi.', 'Please tell us if there is a lift.'));
      if (f.what !== 1 && (!f.m2.trim() || !f.boxes.trim())) return setErr(t('Lisää koko ja laatikoiden määrä. Arvio riittää.', 'Please add the size and number of boxes. A guess is fine.'));
      if (!f.items.trim()) return setErr(t('Kerro lyhyesti, mitä muutetaan.', 'Please tell us briefly what we are moving.'));
      return go(4);
    }
    void send(isQuote ? 'quote' : 'booking');
  }

  async function send(kind: 'booking' | 'quote' | 'pay') {
    if (f.name.trim().length < 2 || !f.phone.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErr(t('Lisää nimi, puhelin ja toimiva sähköposti.', 'Please add your name, phone and a valid email.'));
    if (!f.consent) return setErr(t('Hyväksy tietojen käsittely, niin voimme vastata.', 'Please accept the data processing so we can reply.'));
    setErr(''); setBusy(true);
    const fl = (n: string, lift: string) => `${t('kerros', 'floor')} ${n || '0'}${lift === 'y' ? t(', hissi', ', lift') : lift === 'n' ? t(', ei hissiä', ', no lift') : ''}`;
    const pickup = `${f.a1.trim()}, ${cFrom} (${fl(f.f1, f.l1)})`;
    const dest = `${f.a2.trim()}, ${cTo} (${fl(f.f2, f.l2)})`;
    const extra = [f.m2 && `${f.m2} m²`, f.rooms && `${f.rooms} ${t('huonetta', 'rooms')}`, f.boxes && `${f.boxes} ${t('laatikkoa', 'boxes')}`, f.fix && t('purku/kokoaminen', 'dismantling/assembly')].filter(Boolean).join(', ');
    try {
      await onSubmit({
        request_type: kind === 'quote' ? 'quote' : 'booking',
        name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), service: chosen,
        pickup_location: pickup.slice(0, 300), destination: dest.slice(0, 300),
        preferred_date: f.date, preferred_time: f.time, number_of_movers: pk ? pk.movers : null,
        number_of_rooms: f.rooms ? Number(f.rooms) || null : null,
        large_items: f.items.trim(), message: [WHAT[f.what][i], extra].filter(Boolean).join(' · '),
        elevator_available: null, stairs: null, parking_info: null,
        consent: true, website: f.website, pay_online: kind === 'pay', lang, return_path: window.location.pathname,
      }, kind);
      setDone(kind); onMode?.(kind); go(4);
    } catch (ex) {
      if (ex instanceof SlotTaken) {
        go(1); set('time', '');
        return setErr(t('Joku ehti varata tämän ajan. Valitse toinen aika.', 'Someone just booked this time. Please choose another one.'));
      }
      console.error(ex);
      setErr(t('Lähetys epäonnistui. Kokeile uudelleen tai lähetä WhatsApp-viesti.', 'Sending failed. Please try again or message us on WhatsApp.'));
    } finally { setBusy(false); }
  }

  const titles: P[] = [
    ['Mistä ja minne?', 'Where from and to?'],
    local ? ['Valitse hinta', 'Choose your price'] : ['Saat kiinteän hinnan', 'You get a fixed price'],
    ['Osoitteet ja tavarat', 'Addresses and items'],
    isQuote ? ['Kenelle lähetämme hinnan?', 'Who do we send the price to?'] : ['Yhteystiedot', 'Your details'],
  ];
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${t('Hei MoveX! Muutto', 'Hi MoveX! Move')}: ${cFrom} → ${cTo}, ${f.date ? showDate(f.date) : ''}`)}`;

  const cityField = (id: 'from' | 'to', label: string) => (
    <PlaceInput id={`sb-${id}`} label={label} value={f[id]} place={places[id]} bad={bad === id}
      onText={(v) => { set(id, v); setPlaces((p) => ({ ...p, [id]: null })); setBad(null); }}
      onPick={(p) => { set(id, p.label); setPlaces((o) => ({ ...o, [id]: p })); setBad(null); setErr(''); }}
      text={{ placeholder: t('Paikkakunta', 'Location'), none: t('Ei löytynyt. Kirjoita lähin kunta.', 'Not found. Type the nearest town.') }} />
  );
  const place = (h: string, a: 'a1' | 'a2', fl: 'f1' | 'f2', li: 'l1' | 'l2', ph: string) => (
    <div className="sb-place">
      <div className="mx-f"><label htmlFor={`sb-${a}`}>{h}</label><input id={`sb-${a}`} value={f[a]} onChange={(e) => set(a, e.target.value)} placeholder={ph} maxLength={200} /></div>
      <div className="mx-f"><label htmlFor={`sb-${fl}`}>{t('Kerros', 'Floor')}</label><input id={`sb-${fl}`} inputMode="numeric" value={f[fl]} onChange={(e) => set(fl, e.target.value)} placeholder="1" maxLength={3} /></div>
      <div className="mx-f" role="group" aria-label={`${t('Hissi', 'Lift')}: ${h}`}>
        <div className="sb-tl">{t('Hissi', 'Lift')}</div>
        <div className="sb-yn">{([['y', t('On', 'Yes')], ['n', t('Ei', 'No')]] as const).map(([k, x]) => <button type="button" key={k} id={`sb-${li}${k}`} aria-pressed={f[li] === k} className={f[li] === k ? 'on' : ''} onClick={() => { set(li, k); setErr(''); }}>{x}</button>)}</div>
      </div>
    </div>
  );

  if (done) {
    return (
      <div className="sb" ref={card} id="varaus"><div className="sb-done" role="status">
        <div className="c" aria-hidden="true">✓</div>
        <h2 tabIndex={-1}>{done === 'quote' ? t('Tarjouspyyntö lähetetty', 'Quote request sent') : done === 'pay' ? t('Siirryt maksuun', 'Taking you to payment') : t('Varauspyyntö lähetetty', 'Booking request sent')}</h2>
        <p>{done === 'quote'
          ? t('Tämä ei ole vielä varaus. Lähetämme sinulle kiinteän hinnan, ja sinä päätät.', 'This is not a booking yet. We send you a fixed price and you decide.')
          : done === 'pay'
            ? t('Maksat ensimmäisen tunnin ennakkoon. Se vähennetään loppulaskusta.', 'You pay the first hour in advance. It is deducted from the final bill.')
            : t('Vahvistamme ajan sinulle pian. Maksat vasta muuton jälkeen.', 'We will confirm the time soon. You pay after the move.')}</p>
        <dl className="sb-sum"><dt>{t('Reitti', 'Route')}</dt><dd>{cFrom} → {cTo}</dd><dt>{t('Päivä', 'Date')}</dt><dd>{showDate(f.date)}, {at}</dd><dt>{t('Hinta', 'Price')}</dt><dd>{pk ? `${pk.price} €/h, ${pk.n[i]}` : t('Kiinteä tarjous', 'Fixed quote')}</dd></dl>
        <button type="button" className="mx-btn mx-gray" onClick={() => { setDone(null); onMode?.(null); setF(empty); setPlaces({ from: null, to: null }); go(1); }}>{t('Tee uusi pyyntö', 'Make another request')}</button>
      </div></div>
    );
  }

  return (
    <div className="sb" ref={card} id="varaus">
      <form onSubmit={next} noValidate>
        <div className="sb-bar" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} aria-label={t('Vaihe', 'Step')}><i style={{ width: `${step * 25}%` }} /></div>
        <div className="sb-h"><h2 tabIndex={-1}>{titles[step - 1][i]}</h2><span>{step}/4</span></div>
        {step > 1 && <p className="sb-route">{cFrom} → {cTo} · {showDate(f.date)}, {at}</p>}

        {step === 1 && <>
          <div className="mx-seg" role="group" aria-label={t('Mitä muutetaan', 'What are we moving')}>{WHAT.map((w, n) => <button type="button" key={w[1]} aria-pressed={n === f.what} className={n === f.what ? 'on' : ''} onClick={() => set('what', n)}>{w[i]}</button>)}</div>
          <div className="sb-g2">{cityField('from', t('Mistä', 'From'))}{cityField('to', t('Minne', 'To'))}</div>
          <div className="mx-f"><label htmlFor="sb-date">{t('Päivä', 'Date')}</label><input id="sb-date" type="date" min={minDay} value={f.date} onChange={(e) => { set('date', e.target.value); set('time', ''); setErr(''); }} /></div>
          {f.date && (cal === undefined ? <p className="sb-tl" role="status">{t('Haetaan vapaita aikoja…', 'Loading free times…')}</p> : <div className="mx-f" role="group" aria-labelledby="sb-tl">
            <div className="sb-tl" id="sb-tl">{anyFree ? t('Aloitusaika', 'Start time') : t('Tämä päivä on täynnä', 'This day is fully booked')}</div>
            {anyFree ? <div className="sb-slots">{slots.map((x) => { const on = timeOk && x.v === f.time; return <button type="button" key={x.v} disabled={!x.free} aria-pressed={on} aria-label={x.free ? x.v : `${x.v}, ${t('varattu', 'not available')}`} className={on ? 'on' : ''} onClick={() => { set('time', x.v); setErr(''); }}>{x.v}</button>; })}</div>
              : free && <button type="button" className="mx-btn mx-gray" onClick={() => { set('date', free); set('time', ''); }}>{t('Seuraava vapaa päivä', 'Next free day')}: {showDate(free)}</button>}
          </div>)}
          <p className="sb-hint">{!cFrom || !cTo ? t('Palvelemme koko Suomessa. Kirjoita ja valitse listalta.', 'We serve all of Finland. Type and choose from the list.') : local ? t('Saman kaupungin sisällä: tuntihinta tai kiinteä hinta.', 'Inside one city: hourly price or a fixed price.') : t('Tälle reitille lähetämme kiinteän hinnan.', 'For this route we send you a fixed price.')}</p>
        </>}

        {step === 2 && (local ? <div className="sb-opts" role="radiogroup" aria-label={t('Hinta', 'Price')}>
          {PACKS.map((p) => <label key={p.value} className={pack === p.value ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === p.value} onChange={() => setPack(p.value)} /><span><b>{p.n[i]}</b><small>{p.u[i]}</small></span><em>{p.price} €/h</em></label>)}
          <label className={pack === FIXED ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === FIXED} onChange={() => setPack(FIXED)} /><span><b>{t('Haluan kiinteän hinnan', 'I want a fixed price')}</b><small>{t('Lähetämme tarjouksen, ei sido mihinkään', 'We send a quote, no obligation')}</small></span><em>{t('Tarjous', 'Quote')}</em></label>
        </div> : <div className="sb-fixed">
          <p><b>{t('Yksi hinta koko muutosta.', 'One price for the whole move.')}</b> {t('Laskemme reitin ja tavaramäärän mukaan hinnan, joka sisältää lastauksen, kuljetuksen, purun ja alv:n.', 'Based on your route and items we calculate a price that includes loading, transport, unloading and VAT.')}</p>
          <ul><li>{t('Ei lisämaksuja', 'No extra charges')}</li><li>{t('Pyyntö on maksuton eikä sido sinua', 'Asking is free and without obligation')}</li></ul>
        </div>)}

        {step === 3 && <>
          {place(`${t('Lähtöosoite', 'Pickup address')}, ${cFrom}`, 'a1', 'f1', 'l1', 'Esimerkkikatu 1 A 2')}
          {place(`${t('Uusi osoite', 'New address')}, ${cTo}`, 'a2', 'f2', 'l2', 'Mallitie 3 B 4')}
          {f.what !== 1 && <div className="sb-g3">
            <div className="mx-f"><label htmlFor="sb-m2">{t('Koko, m²', 'Size, m²')}</label><input id="sb-m2" inputMode="numeric" value={f.m2} onChange={(e) => set('m2', e.target.value)} placeholder="45" maxLength={4} /></div>
            <div className="mx-f"><label htmlFor="sb-rooms">{t('Huoneita', 'Rooms')}</label><input id="sb-rooms" inputMode="numeric" value={f.rooms} onChange={(e) => set('rooms', e.target.value)} placeholder="2" maxLength={2} /></div>
            <div className="mx-f"><label htmlFor="sb-boxes">{t('Laatikoita', 'Boxes')}</label><input id="sb-boxes" inputMode="numeric" value={f.boxes} onChange={(e) => set('boxes', e.target.value)} placeholder="15" maxLength={3} /></div>
          </div>}
          <div className="mx-f"><label htmlFor="sb-items">{t('Isot tavarat', 'Large items')}</label><textarea id="sb-items" rows={2} value={f.items} onChange={(e) => set('items', e.target.value)} placeholder={t('esim. kulmasohva 250 cm, sänky 160x200, pesukone', 'e.g. corner sofa 250 cm, bed 160x200, washing machine')} maxLength={1500} /></div>
          <label className="mx-consent"><input type="checkbox" id="sb-fix" checked={f.fix} onChange={(e) => set('fix', e.target.checked)} /><span>{t('Huonekaluja pitää purkaa tai koota', 'Some furniture needs taking apart or assembling')}</span></label>
        </>}

        {step === 4 && <>
          <div className="mx-f"><label htmlFor="sb-name">{t('Nimi', 'Name')}</label><input id="sb-name" value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={120} /></div>
          <div className="sb-g2">
            <div className="mx-f"><label htmlFor="sb-phone">{t('Puhelin', 'Phone')}</label><input id="sb-phone" type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" maxLength={40} /></div>
            <div className="mx-f"><label htmlFor="sb-email">{t('Sähköposti', 'Email')}</label><input id="sb-email" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={254} /></div>
          </div>
          <label className="sb-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website', e.target.value)} /></label>
          <dl className="sb-sum"><dt>{t('Aika', 'Time')}</dt><dd>{showDate(f.date)}, {at}</dd><dt>{t('Mistä', 'From')}</dt><dd>{f.a1}, {cFrom}</dd><dt>{t('Minne', 'To')}</dt><dd>{f.a2}, {cTo}</dd><dt>{t('Hinta', 'Price')}</dt><dd>{pk ? <><b>{pk.price} €/h</b> {pk.n[i]}<br /><small>{t('Sis. alv. Laskutus alkaa noutopaikalla ja päättyy, kun purku on valmis. Vähintään 1 h, sitten 30 min jaksot.', 'Incl. VAT. Billing starts at the pickup and ends when unloading is done. Minimum 1 h, then 30 min steps.')}</small></> : <><b>{t('Kiinteä tarjous', 'Fixed quote')}</b><br /><small>{t('Tämä ei ole vielä varaus.', 'This is not a booking yet.')}</small></>}</dd></dl>
          <label className="mx-consent"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{t('Hyväksyn tietojeni käsittelyn tähän pyyntöön vastaamiseksi.', 'I accept the processing of my data to answer this request.')}</span></label>
        </>}

        {err && <p className="mx-err" role="alert">{err}</p>}
        <div className="sb-act">
          {step > 1 && <button type="button" className="mx-btn mx-gray" onClick={() => go(step - 1)}>{t('Takaisin', 'Back')}</button>}
          <button type="submit" className="mx-btn mx-or" disabled={busy}>{busy ? t('Lähetetään…', 'Sending…') : step < 4 ? t('Jatka', 'Continue') : isQuote ? t('Pyydä kiinteä hinta', 'Get my fixed price') : t('Varaa, maksa muuton jälkeen', 'Book, pay after the move')}</button>
        </div>
        {step === 4 && !isQuote && pk && <button type="button" className="sb-pay" disabled={busy} onClick={() => void send('pay')}>{t(`Tai maksa 1. tunti nyt kortilla (${pk.price} €)`, `Or pay the first hour now by card (€${pk.price})`)}</button>}
        {step === 1 && <p className="sb-wa">{t('Mieluummin viestillä?', 'Prefer to message?')} <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
      </form>
    </div>
  );
}
