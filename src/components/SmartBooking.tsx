import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PRIVACY, TERMS, legalPath } from '@/i18n/legal';
import { isPaymentConfirmed } from '@/lib/payment';
import PlaceInput from '@/components/PlaceInput';
import { exactPlace, loadPlaces, type Place } from '@/lib/places';
import { WHATSAPP_NUMBER } from '@/i18n/translations';
import { count } from '@/lib/analytics';

export type L = 'fi' | 'en';
type P = [string, string];

// Service values must match the allowed list in supabase/functions/submit-quote.
export const PACKS: { value: string; movers: number; price: number; n: P; u: P; pop?: boolean }[] = [
  { value: 'Van + Driver — €50/h, VAT included', movers: 0, price: 50, n: ['Pakettiauto + kuljettaja', 'Van + driver'], u: ['Hoidat lastauksen ja purun itse', 'You take care of loading and unloading'] },
  { value: 'Van + Driver + 1 mover — €75/h, VAT included', movers: 1, price: 75, n: ['1 muuttomies + auto', '1 mover + van'], u: ['Pienet muutot ja yksittäiset huonekalut', 'Small moves and single items'] },
  { value: 'Van + Driver + 2 movers — €100/h, VAT included', movers: 2, price: 100, n: ['2 muuttomiestä + auto', '2 movers + van'], u: ['Yksiöt, kaksiot ja kolmiot', 'Studios and apartments'], pop: true },
  { value: 'Van + Driver + 3 movers — €125/h, VAT included', movers: 3, price: 125, n: ['3 muuttomiestä + auto', '3 movers + van'], u: ['Talot ja raskaat tavarat', 'Houses and heavy items'] },
];
export const FIXED = 'Fixed offer — quote requested';
// Hourly prices for a move inside one city, anywhere in Finland, and between a city and the towns right around it.
// A move from one city to another always gets a fixed price.
const TAMPERE = ['Tampere', 'Pirkkala', 'Nokia', 'Ylöjärvi', 'Lempäälä', 'Kangasala'];
const CAPITAL = ['Helsinki', 'Espoo', 'Vantaa', 'Kauniainen', 'Kerava', 'Tuusula', 'Järvenpää', 'Sipoo', 'Kirkkonummi', 'Nurmijärvi'];
const REGIONS = [
  TAMPERE,
  CAPITAL,
  ['Turku', 'Kaarina', 'Raisio', 'Naantali', 'Lieto', 'Rusko'],
  ['Oulu', 'Kempele', 'Liminka', 'Muhos', 'Tyrnävä'],
  ['Jyväskylä', 'Muurame', 'Laukaa'],
  ['Kuopio', 'Siilinjärvi'],
  ['Lahti', 'Hollola'],
];
const isLocal = (a: Place | null, b: Place | null) => !!a && !!b && (a.city === b.city || REGIONS.some((r) => r.includes(a.city) && r.includes(b.city)));
// Paying in advance online is offered only where we already work every week. Elsewhere we first confirm that we can come.
const canPrepay = (a: Place | null) => !!a && (TAMPERE.includes(a.city) || CAPITAL.includes(a.city));

const WHAT: P[] = [['Koti', 'Home'], ['Yksittäinen tavara', 'Single item'], ['Yritys', 'Business']];

export interface Preset { pack?: string; n: number }

// Every time can always be asked for. The exact time is agreed with the customer afterwards.
const TIMES: { v: string | null; n: P }[] = [
  { v: '09:00', n: ['Aamupäivä', 'Morning'] }, { v: '13:00', n: ['Iltapäivä', 'Afternoon'] },
  { v: '17:00', n: ['Ilta', 'Evening'] }, { v: null, n: ['Joustava', 'Flexible'] },
];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const showDate = (s: string) => s.split('-').reverse().map(Number).join('.');

const empty = {
  what: 0, from: '', to: '', date: '', time: 0,
  a1: '', f1: '', l1: '', a2: '', f2: '', l2: '', m2: '', rooms: '', boxes: '', items: '', fix: false,
  name: '', phone: '', email: '', website: '', consent: false,
};

export default function SmartBooking({ lang, preset, what = 0, onSubmit, onMode }: {
  lang: L; preset: Preset; what?: number;
  onSubmit: (body: Record<string, unknown>, kind: 'booking' | 'quote' | 'pay') => Promise<void>;
  onMode?: (kind: 'booking' | 'quote' | 'pay' | null) => void;
}) {
  const i = lang === 'fi' ? 0 : 1;
  const t = (fi: string, en: string) => (i ? en : fi);
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ ...empty, what });
  const [pack, setPack] = useState<string>(PACKS[2].value);
  // How the customer wants to go on in the last step: pay later, pay the first hour now, or get a price first.
  const [pay, setPay] = useState<'after' | 'now' | 'quote'>('after');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState<null | 'booking' | 'quote' | 'pay' | 'paid'>(null);
  const [places, setPlaces] = useState<{ from: Place | null; to: Place | null }>({ from: null, to: null });
  const [bad, setBad] = useState<'from' | 'to' | null>(null);
  const [minDay, setMinDay] = useState<string>();
  const card = useRef<HTMLDivElement>(null);

  // Set after mount, because the page HTML is built ahead of time.
  useEffect(() => {
    setMinDay(today());
    // Stripe sends the customer back here. The address alone proves nothing, so never say the money has arrived.
    if (new URLSearchParams(window.location.search).get('payment') !== 'success') return;
    setDone('paid');
    let gone = false;
    void isPaymentConfirmed(() => gone).then((ok) => { if (!gone) setConfirmed(ok); });
    return () => { gone = true; };
  }, []);

  useEffect(() => { if (preset.n) { if (preset.pack) setPack(preset.pack); setDone(null); setStep(1); setErr(''); } }, [preset]);

  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setF((p) => ({ ...p, [k]: v }));
  const cFrom = places.from?.label ?? '';
  const cTo = places.to?.label ?? '';
  const local = isLocal(places.from, places.to);
  const at = TIMES[f.time].n[i].toLowerCase();
  const chosen = local ? pack : FIXED;
  const hourly = PACKS.find((p) => p.value === chosen);
  const pk = pay === 'quote' ? undefined : hourly;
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
        return setErr(miss === 'from' ? t('Valitse lähtökaupunki listalta.', 'Please choose the pickup city from the list.') : t('Valitse kohdekaupunki listalta.', 'Please choose the destination city from the list.'));
      }
      if (!f.date || f.date < today()) return setErr(t('Valitse muuttopäivä.', 'Please choose the moving date.'));
      count('step2');
      return go(2);
    }
    if (step === 2) { count('step3'); return go(3); }
    if (step === 3) {
      if (!f.a1.trim() || !f.a2.trim()) return setErr(t('Lisää molemmat osoitteet.', 'Please add both addresses.'));
      if (!/\d/.test(f.f1) || !/\d/.test(f.f2)) return setErr(t('Lisää kerros molempiin osoitteisiin.', 'Please add the floor for both addresses.'));
      if ((parseInt(f.f1.replace(/^\D+/, ''), 10) > 1 && !f.l1) || (parseInt(f.f2.replace(/^\D+/, ''), 10) > 1 && !f.l2)) return setErr(t('Kerro, onko talossa hissi.', 'Please tell us if there is a lift.'));
      if (f.what !== 1 && (!f.m2.trim() || !f.boxes.trim())) return setErr(t('Lisää koko ja laatikoiden määrä. Arvio riittää.', 'Please add the size and number of boxes. A guess is fine.'));
      if (!f.items.trim()) return setErr(t('Kerro lyhyesti, mitä muutetaan.', 'Please tell us briefly what we are moving.'));
      count('step4');
      return go(4);
    }
    void send(isQuote ? 'quote' : pay === 'now' ? 'pay' : 'booking');
  }

  async function send(kind: 'booking' | 'quote' | 'pay') {
    if (f.name.trim().length < 2 || !f.phone.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErr(t('Lisää nimi, puhelin ja toimiva sähköposti.', 'Please add your name, phone and a valid email.'));
    if (!f.consent) return setErr(t('Rastita ruutu, niin voit lähettää pyynnön.', 'Please tick the box to send your request.'));
    setErr(''); setBusy(true);
    const fl = (n: string, lift: string) => `${t('kerros', 'floor')} ${n || '0'}${lift === 'y' ? t(', hissi', ', lift') : lift === 'n' ? t(', ei hissiä', ', no lift') : ''}`;
    const pickup = `${f.a1.trim()}, ${cFrom} (${fl(f.f1, f.l1)})`;
    const dest = `${f.a2.trim()}, ${cTo} (${fl(f.f2, f.l2)})`;
    const extra = [f.m2 && `${f.m2} m²`, f.rooms && `${f.rooms} ${t('huonetta', 'rooms')}`, f.boxes && `${f.boxes} ${t('laatikkoa', 'boxes')}`, f.fix && t('purku/kokoaminen', 'dismantling/assembly')].filter(Boolean).join(', ');
    try {
      await onSubmit({
        request_type: kind === 'quote' ? 'quote' : 'booking',
        name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), service: pk ? chosen : FIXED,
        pickup_location: pickup.slice(0, 300), destination: dest.slice(0, 300),
        preferred_date: f.date, preferred_time: TIMES[f.time].v, number_of_movers: pk ? pk.movers : null,
        number_of_rooms: f.rooms ? Number(f.rooms) || null : null,
        large_items: f.items.trim(), message: [WHAT[f.what][i], extra].filter(Boolean).join(' · '),
        elevator_available: null, stairs: null, parking_info: null,
        consent: true, website: f.website, pay_online: kind === 'pay', lang, return_path: window.location.pathname,
      }, kind);
      count(`sent-${kind}`);
      setDone(kind); onMode?.(kind); go(4);
    } catch (ex) {
      console.error(ex);
      count('send-failed');
      setErr(t('Lähetys epäonnistui. Kokeile uudelleen tai lähetä WhatsApp-viesti.', 'Sending failed. Please try again or message us on WhatsApp.'));
    } finally { setBusy(false); }
  }

  const titles: P[] = [
    ['Mistä ja minne?', 'Where from and to?'],
    local ? ['Valitse hinta', 'Choose your price'] : ['Saat kiinteän hinnan', 'You get a fixed price'],
    ['Osoitteet ja tavarat', 'Addresses and items'],
    !hourly ? ['Yhteystietosi', 'Your contact details'] : ['Yhteystiedot', 'Your details'],
  ];
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${t('Hei MoveX! Muutto', 'Hi MoveX! Move')}: ${cFrom} → ${cTo}, ${f.date ? showDate(f.date) : ''}`)}`;

  const cityField = (id: 'from' | 'to', label: string) => (
    <PlaceInput id={`sb-${id}`} label={label} value={f[id]} place={places[id]} bad={bad === id}
      onText={(v) => { set(id, v); setPlaces((p) => ({ ...p, [id]: null })); setBad(null); }}
      onPick={(p) => { set(id, p.label); setPlaces((o) => ({ ...o, [id]: p })); if (id === 'from' && !canPrepay(p)) setPay((x) => (x === 'now' ? 'after' : x)); setBad(null); setErr(''); }}
      text={{ placeholder: t('Kaupunki tai alue', 'City or area'), none: t('Kirjoita tähän vain kaupunki, esim. Tampere. Katuosoite kysytään myöhemmin.', 'Type only the city here, e.g. Tampere. We ask for the street address later.') }} />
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

  if (done === 'paid') {
    return (
      <div className="sb" ref={card} id="varaus"><div className="sb-done" role="status">
        <div className="c" aria-hidden="true">{confirmed ? '✓' : '…'}</div>
        <h2 tabIndex={-1}>{confirmed ? t('Kiitos, maksu on vastaanotettu', 'Thank you, we received your payment') : t('Kiitos – tarkistamme maksun', 'Thank you – we will verify the payment')}</h2>
        <p>{confirmed ? t('Otamme sinuun yhteyttä ja sovimme tarkan ajan. Maksu vähennetään loppulaskusta.', 'We will contact you and agree the exact time. The payment is deducted from the final bill.') : t('Vahvistamme maksun ja varauksen sinulle erikseen. Vahvistettu ennakkomaksu vähennetään loppulaskusta.', 'We will confirm the payment and booking separately. A confirmed advance payment is deducted from the final bill.')}</p>
        <button type="button" className="mx-btn mx-gray" onClick={() => { setDone(null); go(1); }}>{t('Tee uusi varaus', 'Make another booking')}</button>
      </div></div>
    );
  }

  if (done) {
    return (
      <div className="sb" ref={card} id="varaus"><div className="sb-done" role="status">
        <div className="c" aria-hidden="true">✓</div>
        <h2 tabIndex={-1}>{done === 'quote' ? t('Tarjouspyyntö lähetetty', 'Quote request sent') : done === 'pay' ? t('Siirryt maksuun', 'Taking you to payment') : t('Varauspyyntö lähetetty', 'Booking request sent')}</h2>
        <p>{done === 'quote'
          ? t('Tämä ei ole vielä varaus. Lähetämme sinulle kiinteän hinnan, ja sinä päätät.', 'This is not a booking yet. We send you a fixed price and you decide.')
          : done === 'pay'
            ? t('Maksat ensimmäisen tunnin ennakkoon. Se vähennetään loppulaskusta.', 'You pay the first hour in advance. It is deducted from the final bill.')
            : t('Varaus ei ole vielä vahvistettu. Otamme sinuun yhteyttä, sovimme tarkan ajan ja vahvistamme varauksen.', 'Your booking is not confirmed yet. We will contact you, agree the exact time and confirm the booking.')}</p>
        <dl className="sb-sum"><dt>{t('Reitti', 'Route')}</dt><dd>{cFrom} → {cTo}</dd><dt>{t('Päivä', 'Date')}</dt><dd>{showDate(f.date)}, {at}</dd><dt>{t('Hinta', 'Price')}</dt><dd>{pk ? `${pk.price} €/h, ${pk.n[i]}` : t('Kiinteä tarjous', 'Fixed quote')}</dd></dl>
        <button type="button" className="mx-btn mx-gray" onClick={() => { setDone(null); setPay('after'); onMode?.(null); setF({ ...empty, what }); setPlaces({ from: null, to: null }); go(1); }}>{t('Tee uusi pyyntö', 'Make another request')}</button>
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
          <div className="sb-g2">{cityField('from', t('Mistä (kaupunki)', 'From (city)'))}{cityField('to', t('Minne (kaupunki)', 'To (city)'))}</div>
          <div className="sb-g2">
            <div className="mx-f"><label htmlFor="sb-date">{t('Päivä', 'Date')}</label><input id="sb-date" type="date" min={minDay} value={f.date} onChange={(e) => set('date', e.target.value)} /></div>
            <div className="mx-f"><label htmlFor="sb-time">{t('Aika', 'Time')}</label><select id="sb-time" value={f.time} onChange={(e) => set('time', Number(e.target.value))}>{TIMES.map((x, n) => <option key={x.n[1]} value={n}>{x.n[i]}</option>)}</select></div>
          </div>
          <p className="sb-hint">{!cFrom || !cTo ? t('Valitse kaupunki listalta. Katuosoite kysytään myöhemmin.', 'Choose the city from the list. We ask for the street address later.') : local ? t('Paikallinen muutto: valitse tuntihinta tai kiinteä hinta.', 'Local move: choose an hourly rate or a fixed price.') : t('Muutto toiseen kaupunkiin: lähetämme sinulle kiinteän hinnan.', 'Moving to another city: we send you a fixed price.')}</p>
        </>}

        {step === 2 && (local ? <div className="sb-opts" role="radiogroup" aria-label={t('Hinta', 'Price')}>
          {PACKS.map((p) => <label key={p.value} className={pack === p.value ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === p.value} onChange={() => setPack(p.value)} /><span><b>{p.n[i]}</b>{p.u[i] && <small>{p.u[i]}</small>}</span><em>{p.price} €/h</em></label>)}
          <label className={pack === FIXED ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === FIXED} onChange={() => setPack(FIXED)} /><span><b>{t('Haluan kiinteän hinnan', 'I want a fixed price')}</b><small>{t('Yksi hinta koko muutolle tavaroiden, kerrosten ja hissin mukaan', 'One price for the whole move, based on your items, floors and lift')}</small></span><em>{t('Tarjous', 'Quote')}</em></label>
        </div> : <div className="sb-fixed">
          <p><b>{t('Yksi hinta koko muutosta.', 'One price for the whole move.')}</b> {t('Laskemme reitin ja tavaramäärän mukaan hinnan, joka sisältää lastauksen, kuljetuksen, purun ja alv:n.', 'Based on your route and items we calculate a price that includes loading, transport, unloading and VAT.')}</p>
          <ul><li>{t('Ei lisämaksuja', 'No extra charges')}</li><li>{t('Pyyntö on maksuton eikä sido sinua', 'Asking is free and without obligation')}</li></ul>
        </div>)}

        {step === 3 && <>
          {place(`${t('Lähtöosoite', 'Pickup address')}, ${cFrom}`, 'a1', 'f1', 'l1', 'Esimerkkikatu 1 A 2')}
          {f.what !== 1 && <div className="sb-g3">
            <div className="mx-f"><label htmlFor="sb-m2">{t('Koko, m²', 'Size, m²')}</label><input id="sb-m2" inputMode="numeric" value={f.m2} onChange={(e) => set('m2', e.target.value)} placeholder="45" maxLength={4} /></div>
            <div className="mx-f"><label htmlFor="sb-rooms">{t('Huoneita', 'Rooms')}</label><input id="sb-rooms" inputMode="numeric" value={f.rooms} onChange={(e) => set('rooms', e.target.value)} placeholder="2" maxLength={2} /></div>
            <div className="mx-f"><label htmlFor="sb-boxes">{t('Laatikoita', 'Boxes')}</label><input id="sb-boxes" inputMode="numeric" value={f.boxes} onChange={(e) => set('boxes', e.target.value)} placeholder="15" maxLength={3} /></div>
          </div>}
          {place(`${t('Uusi osoite', 'New address')}, ${cTo}`, 'a2', 'f2', 'l2', 'Mallitie 3 B 4')}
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
          {hourly && <div className="sb-opts" role="radiogroup" aria-label={t('Maksutapa', 'Payment')}>
            <div className="sb-tl">{t('Miten haluat jatkaa?', 'How would you like to continue?')}</div>
            {([
              ['after', t('Varaan ja maksan muuton jälkeen', 'Book now, pay after the move'), t('Kortti, MobilePay, tilisiirto tai käteinen', 'Card, MobilePay, bank transfer or cash'), ''],
              ['now', t('Varaan ja maksan 1. tunnin nyt', 'Book and pay the first hour now'), t('Kortilla. Vähennetään loppulaskusta.', 'By card. Deducted from the final bill.'), `${hourly.price} €`],
              ['quote', t('Haluan ensin tarjouksen', 'Send me a quote first'), t('Kiinteä hinta koko muutosta, ei sido sinua', 'One price for the whole move, no obligation'), ''],
            ] as const).filter(([k]) => k !== 'now' || canPrepay(places.from)).map(([k, h, d, e]) => <label key={k} className={pay === k ? 'on' : ''}><input type="radio" name="sb-how" checked={pay === k} onChange={() => { setPay(k); setErr(''); }} /><span><b>{h}</b><small>{d}</small></span><em>{e}</em></label>)}
          </div>}
          <label className="mx-consent"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{t('Olen lukenut ', 'I have read the ')}<a href={legalPath(PRIVACY, lang)} target="_blank" rel="noopener">{t('tietosuojaselosteen', 'privacy notice')}</a>{t(' ja hyväksyn ', ' and accept the ')}<a href={legalPath(TERMS, lang)} target="_blank" rel="noopener">{t('palveluehdot', 'terms of service')}</a>.</span></label>
        </>}

        {err && <p className="mx-err" role="alert">{err}</p>}
        <div className="sb-act">
          {step > 1 && <button type="button" className="mx-btn mx-gray" onClick={() => go(step - 1)}>{t('Takaisin', 'Back')}</button>}
          <button type="submit" className="mx-btn mx-or" disabled={busy}>{busy ? t('Lähetetään…', 'Sending…') : step < 4 ? t('Jatka', 'Continue') : isQuote ? t('Pyydä kiinteä hinta', 'Get my fixed price') : pay === 'now' && pk ? t(`Varaa ja maksa ${pk.price} €`, `Book and pay €${pk.price}`) : t('Varaa muutto', 'Book the move')}</button>
        </div>
        <p className="sb-wa">{t('Mieluummin viestillä?', 'Prefer to message?')} <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
      </form>
    </div>
  );
}
