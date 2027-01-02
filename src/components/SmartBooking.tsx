import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { PRIVACY, TERMS, legalPath } from '@/i18n/legal';
import { isPaymentConfirmed } from '@/lib/payment';
import PlaceInput from '@/components/PlaceInput';
import DateField from '@/components/DateField';
import { exactAddress, loadAddresses, needsNumber, type Address } from '@/lib/addresses';
import type { Place } from '@/lib/places';
import { WHATSAPP_NUMBER } from '@/i18n/translations';
import { count } from '@/lib/analytics';
import { fullDateText, isFullDate } from '@/lib/fullDates';
import { CREWS, START_TIMES, clock, isFree, loadBusy, type AreaBusy } from '@/lib/slots';

export type L = 'fi' | 'en';
type P = [string, string];

// Service values must match the allowed list in supabase/functions/submit-quote.
export const PACKS: { value: string; movers: number; price: number; n: P; u: P; pop?: boolean }[] = [
  { value: 'Van + Driver — €50/h, VAT included', movers: 0, price: 50, n: ['Pakettiauto + kuljettaja', 'Van + driver'], u: ['Hoidat lastauksen ja purun itse', 'You take care of loading and unloading'] },
  { value: 'Van + Driver + 1 mover — €75/h, VAT included', movers: 1, price: 75, n: ['1 muuttomies + auto', '1 mover + van'], u: ['Kuljettaja ajaa ja kantaa. Pienet muutot ja yksittäiset huonekalut', 'The driver also carries. Small moves and single items'] },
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

// Who carries decides which prices are shown. Nothing is chosen for the customer before that.
type Carry = '' | 'self' | 'help' | 'unsure';
const CARRY: { k: Exclude<Carry, ''>; n: P; note: P }[] = [
  { k: 'self', n: ['Kannamme itse', 'We carry everything'], note: ['Asiakas kantaa itse', 'Customer carries'] },
  { k: 'help', n: ['Tarvitsemme kantoapua', 'We need carrying help'], note: ['Tarvitsee kantoapua', 'Needs carrying help'] },
  { k: 'unsure', n: ['En ole varma', 'I’m not sure'], note: ['Ei ole varma kantoavusta', 'Not sure about carrying help'] },
];

const WHAT: P[] = [['Muutto', 'Home move'], ['Huonekalut ja tavarat', 'Furniture & items']];
// What is saved with the request. The calendar (jobOf in availability.ts) looks for "Yksittäinen tavara" / "Single item"
// at the start of the message, so these must keep beginning that way.
const WHAT_SENT: P[] = [['Muutto', 'Home move'], ['Yksittäinen tavara tai useampi', 'Single item or several']];

export interface Preset { pack?: string; n: number }

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const showDate = (s: string) => s.split('-').reverse().map(Number).join('.');

const empty = {
  what: 0, from: '', to: '', date: '', time: '',
  f1: '', l1: '', f2: '', l2: '', m2: '', boxes: '', items: '', fix: false,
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
  const [pack, setPack] = useState<string>('');
  const [carry, setCarry] = useState<Carry>('');
  // The address each floor was given for. If the address changes, the old floor and lift no longer apply.
  const floorFor = useRef<{ from: string; to: string }>({ from: '', to: '' });
  // How the customer wants to go on in the last step: pay later, pay some hours now, or get a price first.
  const [pay, setPay] = useState<'after' | 'now' | 'quote'>('after');
  const [wanted, setHours] = useState(1);
  // What the customer is typing in the hours field right now.
  const [typed, setTyped] = useState<string | null>(null);
  const [err, setErr] = useState('');
  // Which question the message is about, so that only those fields turn red, and only until they are filled in.
  const [miss, setMiss] = useState('');
  const red = (about: string, wrong: boolean) => (!!err && miss === about && wrong) || undefined;
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState<null | 'booking' | 'quote' | 'pay' | 'paid'>(null);
  const [places, setPlaces] = useState<{ from: Address | null; to: Address | null }>({ from: null, to: null });
  const [bad, setBad] = useState<'from' | 'to' | null>(null);
  const [minDay, setMinDay] = useState<string>();
  const [taken, setTaken] = useState<AreaBusy>({});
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

  useEffect(() => { if (preset.n) { if (preset.pack) { setPack(preset.pack); setCarry(preset.pack === PACKS[0].value ? 'self' : preset.pack === FIXED ? '' : 'help'); } setDone(null); setStep(1); setErr(''); } }, [preset]);

  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setF((p) => ({ ...p, [k]: v }));
  const cFrom = places.from?.city ?? '';
  const cTo = places.to?.city ?? '';
  const local = isLocal(places.from, places.to);
  const chosen = local ? pack : FIXED;
  const hourly = PACKS.find((p) => p.value === chosen);
  const pk = pay === 'quote' ? undefined : hourly;
  const isQuote = !pk;
  const area = !places.from ? null : TAMPERE.includes(places.from.city) ? 'tampere' as const : CAPITAL.includes(places.from.city) ? 'capital' as const : null;
  const fits = (taken: AreaBusy, min: number) => !area || isFree(taken[area]?.[f.date] ?? [], min, CREWS[area]);
  // Today only times at least an hour from now can be chosen.
  const passed = (min: number) => { const d = new Date(); return f.date === today() && min < d.getHours() * 60 + d.getMinutes() + 60; };
  const canStart = (min: number) => !passed(min) && fits(taken, min);
  // A time chosen earlier no longer counts if the day or the pickup area has changed so that it is taken.
  const time = f.time === 'flex' || START_TIMES.some((x) => clock(x) === f.time && canStart(x)) ? f.time : '';
  const at = time === 'flex' ? t('joustava aika', 'flexible time') : time && t(`klo ${time.replace(/^0/, '').replace(':', '.')}`, time);
  const when = `${showDate(f.date)}${at ? `, ${at}` : ''}`;
  // The customer decides how many hours to pay. The only ceiling is the 10 000 € that one online payment can be.
  const maxHours = Math.floor((10000 / (hourly?.price ?? 50)) * 2) / 2;
  const clampHours = (n: number) => Math.min(maxHours, Math.max(1, Math.round(n * 2) / 2));
  const hours = clampHours(wanted);
  const pickHours = (n: number) => { setTyped(null); setHours(clampHours(n)); };
  const advance = pay === 'now' ? hours : 0;
  // 112.5 → "112,50 €" in Finnish and "€112.50" in English
  const euro = (n: number) => { const x = Number.isInteger(n) ? String(n) : n.toFixed(2); return i ? `€${x}` : `${x.replace('.', ',')} €`; };
  const hourText = (h: number) => t(`${String(h).replace('.', ',')} ${h === 1 ? 'tunti' : 'tuntia'}`, `${h} ${h === 1 ? 'hour' : 'hours'}`);

  const floorText = (n: string, lift: string) => `${t('kerros', 'floor')} ${n || '0'}${lift === 'y' ? t(', hissi', ', lift') : lift === 'n' ? t(', ei hissiä', ', no lift') : ''}`;
  // In the 50 €/h van + driver service the customer does the work, so taking furniture apart is not offered there.
  const canFix = chosen !== PACKS[0].value;
  // Size and boxes are asked only for homes and businesses, so never show or send them for a single item.
  const extraText = [f.what !== 1 && f.m2 && `${f.m2} m²`, f.what !== 1 && f.boxes && `${f.boxes} ${t('laatikkoa', 'boxes')}`, canFix && f.fix && t('purku/kokoaminen', 'dismantling/assembly')].filter(Boolean).join(', ');
  const confirmPlace = (id: 'from' | 'to', p: Address) => {
    const key = `${p.street ?? p.name}|${p.city}`, old = floorFor.current[id];
    floorFor.current[id] = key;
    if (id === 'from' && !canPrepay(p)) setPay((x) => (x === 'now' ? 'after' : x));
    if (old && old !== key) setF((x) => (id === 'from' ? { ...x, f1: '', l1: '' } : { ...x, f2: '', l2: '' }));
  };
  const chooseCarry = (k: Carry) => {
    setCarry(k); setErr('');
    setPack((p) => (p === FIXED && !carry ? FIXED : k === 'self' ? PACKS[0].value : k === 'unsure' ? FIXED : p === PACKS[0].value || carry === 'unsure' ? '' : p));
  };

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
    setMiss('');
    if (step === 1) {
      try { await Promise.all([loadAddresses(f.from), loadAddresses(f.to)]); } catch { /* A town after the street is enough without the list. */ }
      const found = { from: places.from ? { place: places.from, text: f.from } : exactAddress(f.from), to: places.to ? { place: places.to, text: f.to } : exactAddress(f.to) };
      setPlaces({ from: found.from?.place ?? null, to: found.to?.place ?? null });
      for (const id of ['from', 'to'] as const) {
        const x = found[id], short = x && needsNumber(x.place, x.text);
        if (x && !short) { set(id, x.text); continue; }
        setBad(id);
        document.getElementById(`sb-${id}`)?.focus();
        return setErr(short ? t('Lisää talon numero osoitteeseen.', 'Please add the house number.')
          : id === 'from' ? t('Valitse lähtöosoite listalta tai kirjoita katu ja kaupunki.', 'Please choose the pickup address from the list, or type the street and town.')
            : t('Valitse uusi osoite listalta tai kirjoita katu ja kaupunki.', 'Please choose the new address from the list, or type the street and town.'));
      }
      setBad(null);
      confirmPlace('from', found.from!.place); confirmPlace('to', found.to!.place);
      if (!f.date || f.date < today()) { setMiss('date'); return setErr(t('Valitse muuttopäivä.', 'Please choose the moving date.')); }
      if (isFullDate(f.date)) { setErr(''); document.getElementById('sb-date')?.focus(); return; }
      void loadBusy().then(setTaken);
      count('step2');
      return go(2);
    }
    if (step === 2) {
      if (!carry) return setErr(t('Kerro, kuka kantaa tavarat.', 'Please tell us who will carry.'));
      if (local && !pack) return setErr(t('Valitse hinta tai pyydä kiinteä hinta.', 'Please choose a price or ask for a fixed price.'));
      if (!/\d/.test(f.f1) || !/\d/.test(f.f2)) { setMiss('floor'); return setErr(t('Lisää kerros molempiin osoitteisiin.', 'Please add the floor for both addresses.')); }
      if ((parseInt(f.f1.replace(/^\D+/, ''), 10) > 1 && !f.l1) || (parseInt(f.f2.replace(/^\D+/, ''), 10) > 1 && !f.l2)) return setErr(t('Kerro, onko talossa hissi.', 'Please tell us if there is a lift.'));
      if (!f.items.trim()) { setMiss('items'); return setErr(t('Kerro lyhyesti, mitä muutetaan.', 'Please tell us briefly what we are moving.')); }
      if (!time) return setErr(t('Valitse aloitusaika.', 'Please choose a start time.'));
      count('step3');
      return go(3);
    }
    void send(isQuote ? 'quote' : advance ? 'pay' : 'booking');
  }

  async function send(kind: 'booking' | 'quote' | 'pay') {
    if (f.name.trim().length < 2 || !f.phone.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) { setMiss('contact'); return setErr(t('Lisää nimi, puhelin ja toimiva sähköposti.', 'Please add your name, phone and a valid email.')); }
    if (!f.consent) return setErr(t('Rastita ruutu, niin voit lähettää pyynnön.', 'Please tick the box to send your request.'));
    setErr(''); setBusy(true);
    if (time !== 'flex' && area) {
      // Someone else may have taken the time while this form was being filled in.
      const now = await loadBusy(), [h, m] = time.split(':').map(Number);
      setTaken(now);
      if (!fits(now, h * 60 + m)) { setBusy(false); go(2); return setErr(t('Tämä aika ehdittiin juuri varata. Valitse toinen aika.', 'This time was just taken. Please choose another time.')); }
    }
    const pickup = `${f.from.trim()} (${floorText(f.f1, f.l1)})`;
    const dest = `${f.to.trim()} (${floorText(f.f2, f.l2)})`;
    try {
      await onSubmit({
        request_type: kind === 'quote' ? 'quote' : 'booking',
        name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), service: pk ? chosen : FIXED,
        pickup_location: pickup.slice(0, 300), destination: dest.slice(0, 300),
        preferred_date: f.date, preferred_time: time === 'flex' ? null : time, number_of_movers: pk ? pk.movers : null,
        number_of_rooms: null,
        large_items: f.items.trim(), message: [WHAT_SENT[f.what][i], carry && CARRY.find((c) => c.k === carry)?.note[i], extraText].filter(Boolean).join(' · '),
        elevator_available: null, stairs: null, parking_info: null,
        consent: true, website: f.website, pay_online: kind === 'pay', advance_hours: kind === 'pay' ? advance : null, lang, return_path: window.location.pathname,
      }, kind);
      count(`sent-${kind}`);
      setDone(kind); onMode?.(kind); go(3);
    } catch (ex) {
      console.error(ex);
      count('send-failed');
      setErr(t('Lähetys epäonnistui. Kokeile uudelleen tai lähetä WhatsApp-viesti.', 'Sending failed. Please try again or message us on WhatsApp.'));
    } finally { setBusy(false); }
  }

  const titles: P[] = [
    ['Mistä ja minne?', 'Where from and to?'],
    local ? ['Hinta ja tavarat', 'Price and items'] : ['Mitä muutetaan?', 'What are we moving?'],
    !hourly ? ['Yhteystietosi', 'Your contact details'] : ['Yhteystiedot', 'Your details'],
  ];
  // Everything the customer has filled in so far goes along to WhatsApp, so nothing has to be typed twice.
  const waPlace = (address: string, floor: string, lift: string) => `${address.trim()}${floor || lift ? ` (${[floor && `${t('kerros', 'floor')} ${floor}`, lift === 'y' ? t('hissi', 'lift') : lift === 'n' ? t('ei hissiä', 'no lift') : ''].filter(Boolean).join(', ')})` : ''}`;
  const waRows: [string, string | false | undefined][] = [
    [t('Mistä', 'From'), waPlace(f.from, f.f1, f.l1)],
    [t('Minne', 'To'), waPlace(f.to, f.f2, f.l2)],
    [t('Päivä', 'Date'), f.date && when],
    [t('Mitä', 'What'), WHAT[f.what][i]],
    [t('Kantaminen', 'Carrying'), carry && CARRY.find((c) => c.k === carry)?.n[i]],
    [t('Tavarat', 'Items'), [f.items.trim(), extraText].filter(Boolean).join(' · ')],
    [t('Hinta', 'Price'), step > 1 && (pk ? `${pk.price} €/h, ${pk.n[i]}` : chosen === FIXED || pay === 'quote' ? t('Kiinteä tarjous', 'Fixed quote') : '')],
  ];
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cFrom && cTo ? [t('Hei MoveX! Pyydän tarjousta.', 'Hi MoveX! I would like a quote.'), ...waRows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join('\n') : t('Hei MoveX! Haluaisin pyytää tarjouksen muutosta tai kuljetuksesta.', 'Hi MoveX! I would like a quote for a move or transport.'))}`;

  const addressField = (id: 'from' | 'to', label: string) => (
    <PlaceInput id={`sb-${id}`} label={label} value={f[id]} place={places[id]} bad={bad === id}
      onChange={(v, p) => { set(id, v); setPlaces((o) => ({ ...o, [id]: p })); setBad(null); setErr(''); }}
      text={{ placeholder: t('Katu ja numero', 'Street and number'), number: t('lisää talon numero', 'add the house number'), none: t('Katua ei löytynyt. Kirjoita katu, numero ja kaupunki, esim. Uusikatu 5, Tampere.', 'Street not found. Type the street, number and town, e.g. Uusikatu 5, Tampere.') }} />
  );
  const floorRow = (h: string, address: string, fl: 'f1' | 'f2', li: 'l1' | 'l2') => (
    <div className="sb-place" role="group" aria-label={`${h}: ${address}`}>
      <p className="sb-addr"><b>{h}</b>{address}</p>
      <div className="mx-f"><label htmlFor={`sb-${fl}`}>{t('Kerros', 'Floor')}</label><input id={`sb-${fl}`} aria-invalid={red('floor', !/\d/.test(f[fl]))} inputMode="numeric" value={f[fl]} onChange={(e) => set(fl, e.target.value)} placeholder="1" maxLength={3} /></div>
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
            ? t(`Maksat ennakkoon ${hourText(hours)}. Maksu vähennetään loppulaskusta.`, `You pay ${hourText(hours)} in advance. The payment is deducted from the final bill.`)
            : t('Varaus ei ole vielä vahvistettu. Otamme sinuun yhteyttä, sovimme tarkan ajan ja vahvistamme varauksen.', 'Your booking is not confirmed yet. We will contact you, agree the exact time and confirm the booking.')}</p>
        <dl className="sb-sum"><dt>{t('Reitti', 'Route')}</dt><dd>{cFrom} → {cTo}</dd><dt>{t('Päivä', 'Date')}</dt><dd>{when}</dd><dt>{t('Hinta', 'Price')}</dt><dd>{pk ? `${pk.price} €/h, ${pk.n[i]}` : t('Kiinteä tarjous', 'Fixed quote')}</dd></dl>
        <button type="button" className="mx-btn mx-gray" onClick={() => { setDone(null); setPay('after'); setHours(1); onMode?.(null); setF({ ...empty, what }); setPack(''); setCarry(''); floorFor.current = { from: '', to: '' }; setPlaces({ from: null, to: null }); go(1); }}>{t('Tee uusi pyyntö', 'Make another request')}</button>
      </div></div>
    );
  }

  return (
    <div className="sb" ref={card} id="varaus">
      <form onSubmit={next} noValidate>
        <div className="sb-bar" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} aria-label={t('Vaihe', 'Step')}><i style={{ width: `${(step / 3) * 100}%` }} /></div>
        <div className="sb-h"><h2 tabIndex={-1}>{titles[step - 1][i]}</h2><span>{step}/3</span></div>
        {step > 1 && <p className="sb-route">{cFrom} → {cTo} · {when}</p>}

        {step === 1 && <>
          <div className="mx-seg" role="group" aria-label={t('Mitä muutetaan', 'What are we moving')}>{WHAT.map((w, n) => <button type="button" key={w[1]} aria-pressed={n === f.what} className={n === f.what ? 'on' : ''} onClick={() => set('what', n)}>{w[i]}</button>)}</div>
          {addressField('from', t('Mistä', 'From'))}
          {addressField('to', t('Minne', 'To'))}
          <div className="sb-when">
            <div className="mx-f"><label htmlFor="sb-date" id="sb-date-l">{t('Päivä', 'Date')}</label><DateField id="sb-date" bad={red('date', !f.date || f.date < today())} value={f.date} min={minDay} en={lang === 'en'} onChange={(v) => { set('date', v); setErr(''); }} /></div>
          </div>
          <p className="sb-hint" role="status">{isFullDate(f.date) ? fullDateText(lang === 'fi') : !cFrom || !cTo ? t('Ala kirjoittaa katua ja valitse osoite listalta.', 'Start typing the street and choose the address from the list.') : local ? t('Paikallinen muutto: valitse tuntihinta tai kiinteä hinta.', 'Local move: choose an hourly rate or a fixed price.') : t('Muutto toiseen kaupunkiin: lähetämme sinulle kiinteän hinnan.', 'Moving to another city: we send you a fixed price.')}</p>
        </>}

        {step === 2 && <>
          <div className="sb-carry" role="group" aria-label={t('Kuka kantaa tavarat lähtö- ja määränpäässä?', 'Who will carry at pickup and delivery?')}>
            <div className="sb-tl">{t('Kuka kantaa tavarat?', 'Who will carry?')}</div>
            {CARRY.map((c) => <button type="button" key={c.k} aria-pressed={carry === c.k} className={carry === c.k ? 'on' : ''} onClick={() => chooseCarry(c.k)}>{c.n[i]}</button>)}
          </div>
          {carry === 'unsure' && <p className="sb-hint">{t('Ei haittaa. Kerro tavarat ja kerrokset, niin ehdotamme sopivaa vaihtoehtoa ja hintaa.', 'No problem. Tell us the items and floors, and we suggest a suitable option and price.')}</p>}
          {local ? <>
          {(carry === 'self' || carry === 'help' || (!carry && pack === FIXED)) && <><div className="sb-opts" role="radiogroup" aria-label={t('Hinta', 'Price')}>
            {PACKS.filter((p) => carry && (carry === 'self') === (p.movers === 0)).map((p) => <label key={p.value} className={pack === p.value ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === p.value} onChange={() => { setPack(p.value); setErr(''); }} /><span><b>{p.n[i]}</b>{p.u[i] && <small>{p.u[i]}</small>}</span><em>{p.price} €/h</em></label>)}
            <label className={pack === FIXED ? 'on' : ''}><input type="radio" name="sb-pack" checked={pack === FIXED} onChange={() => { setPack(FIXED); setErr(''); }} /><span><b>{t('Haluan kiinteän hinnan', 'I want a fixed price')}</b><small>{t('Yksi hinta koko muutolle tavaroiden, kerrosten ja hissin mukaan', 'One price for the whole move, based on your items, floors and lift')}</small></span><em>{t('Tarjous', 'Quote')}</em></label>
          </div>
          {carry && <p className="sb-min">{t('Tuntihinnat sis. alv. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksoissa.', 'Hourly prices incl. VAT. Minimum 1 hour, then in 30-minute steps.')}</p>}</>}
        </> : <div className="sb-fixed">
          <p><b>{t('Yksi hinta koko muutosta.', 'One price for the whole move.')}</b> {carry === 'self' ? t('Laskemme hinnan reitin ja tavaramäärän mukaan. Se sisältää kuljetuksen ja alv:n. Te hoidatte lastauksen ja purun.', 'We calculate the price from your route and items. It includes transport and VAT. You take care of loading and unloading.') : carry === 'help' ? t('Laskemme hinnan reitin ja tavaramäärän mukaan. Se sisältää lastauksen, kuljetuksen, purun ja alv:n.', 'We calculate the price from your route and items. It includes loading, transport, unloading and VAT.') : t('Laskemme hinnan reitin, tavaramäärän ja kantoavun mukaan. Hinta sisältää alv:n.', 'We calculate the price from your route, items and carrying help. VAT is included.')}</p>
          <ul><li>{t('Ei lisämaksuja', 'No extra charges')}</li><li>{t('Pyyntö on maksuton eikä sido sinua', 'Asking is free and without obligation')}</li></ul>
        </div>}
          {floorRow(t('Lähtö', 'Pickup'), f.from, 'f1', 'l1')}
          {floorRow(t('Uusi osoite', 'New address'), f.to, 'f2', 'l2')}
          <div className="mx-f"><label htmlFor="sb-items">{t('Isot tavarat', 'Large items')}</label><textarea id="sb-items" aria-invalid={red('items', !f.items.trim())} rows={2} value={f.items} onChange={(e) => set('items', e.target.value)} placeholder={t('esim. kulmasohva 250 cm, sänky 160x200, pesukone', 'e.g. corner sofa 250 cm, bed 160x200, washing machine')} maxLength={1500} /></div>
          {canFix && <label className="mx-consent"><input type="checkbox" id="sb-fix" checked={f.fix} onChange={(e) => set('fix', e.target.checked)} /><span>{t('Huonekaluja pitää purkaa tai koota', 'Some furniture needs taking apart or assembling')}</span></label>}
          {f.what !== 1 && <div className="sb-g2">
            <div className="mx-f"><label htmlFor="sb-m2">{t('Koko, m² (jos tiedät)', 'Size, m² (if known)')}</label><input id="sb-m2" inputMode="numeric" value={f.m2} onChange={(e) => set('m2', e.target.value)} placeholder="45" maxLength={4} /></div>
            <div className="mx-f"><label htmlFor="sb-boxes">{t('Laatikoita (arvio)', 'Boxes (a guess)')}</label><input id="sb-boxes" inputMode="numeric" value={f.boxes} onChange={(e) => set('boxes', e.target.value)} placeholder="15" maxLength={3} /></div>
          </div>}
          <div className="sb-times" role="group" aria-labelledby="sb-time-l">
            <div className="sb-tl" id="sb-time-l">{t('Aloitusaika', 'Start time')} {showDate(f.date)}</div>
            <div className="sb-slots">
              <button type="button" className={`sb-any${time === 'flex' ? ' on' : ''}`} aria-pressed={time === 'flex'} onClick={() => { set('time', 'flex'); setErr(''); }}>{t('Aika on joustava', 'My time is flexible')}</button>
              {START_TIMES.map((x) => { const c = clock(x), ok = canStart(x); return <button type="button" key={x} disabled={!ok} className={time === c ? 'on' : ''} aria-pressed={time === c} aria-label={ok ? c : `${c}, ${t('ei varattavissa', 'not available')}`} onClick={() => { set('time', c); setErr(''); }}>{c}</button>; })}
            </div>
          </div>
        </>}

        {step === 3 && <>
          <div className="mx-f"><label htmlFor="sb-name">{t('Nimi', 'Name')}</label><input id="sb-name" aria-invalid={red('contact', f.name.trim().length < 2)} value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={120} /></div>
          <div className="sb-g2">
            <div className="mx-f"><label htmlFor="sb-phone">{t('Puhelin', 'Phone')}</label><input id="sb-phone" aria-invalid={red('contact', !f.phone.trim())} type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" maxLength={40} /></div>
            <div className="mx-f"><label htmlFor="sb-email">{t('Sähköposti', 'Email')}</label><input id="sb-email" aria-invalid={red('contact', !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()))} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={254} /></div>
          </div>
          <label className="sb-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website', e.target.value)} /></label>
          <dl className="sb-sum"><dt>{t('Aika', 'Time')}</dt><dd>{when}</dd><dt>{t('Mistä', 'From')}</dt><dd>{f.from}<br /><small>{floorText(f.f1, f.l1)}</small></dd><dt>{t('Minne', 'To')}</dt><dd>{f.to}<br /><small>{floorText(f.f2, f.l2)}</small></dd>
            <dt>{t('Tavarat', 'Items')}</dt><dd className="sb-items">{f.items.trim()}{extraText && <><br /><small>{extraText}</small></>}<br /><button type="button" className="sb-edit" onClick={() => go(2)}>{t('Muuta tietoja', 'Edit details')}</button></dd><dt>{t('Hinta', 'Price')}</dt><dd>{pk ? <><b>{pk.price} €/h</b> {pk.n[i]}<br /><small>{t('Sis. alv. Laskutus alkaa noutopaikalla ja päättyy, kun purku on valmis. Vähintään 1 h, sitten 30 min jaksot.', 'Incl. VAT. Billing starts at the pickup and ends when unloading is done. Minimum 1 h, then 30 min steps.')}</small></> : <><b>{t('Kiinteä tarjous', 'Fixed quote')}</b></>}</dd></dl>
          {hourly && <div className="sb-opts" role="radiogroup" aria-label={t('Maksutapa', 'Payment')}>
            <div className="sb-tl">{t('Miten haluat jatkaa?', 'How would you like to continue?')}</div>
            {([
              ['after', t('Pyydän varausta ja maksan muuton jälkeen', 'Request a booking, pay after the move'), t('Kortti, MobilePay, tilisiirto tai käteinen', 'Card, MobilePay, bank transfer or cash'), ''],
              ['now', t('Pyydän varausta ja maksan nyt', 'Request a booking and pay now'), t('Valitse, montako tuntia maksat. Vähennetään loppulaskusta.', 'Choose how many hours to pay. Deducted from the final bill.'), pay === 'now' ? euro(hourly.price * hours) : ''],
              ['quote', t('Haluan ensin tarjouksen', 'Send me a quote first'), t('Kiinteä hinta koko muutosta, ei sido sinua', 'One price for the whole move, no obligation'), ''],
            ] as const).filter(([k]) => k !== 'now' || canPrepay(places.from)).map(([k, h, d, e]) => <Fragment key={k}><label className={pay === k ? 'on' : ''}><input type="radio" name="sb-how" checked={pay === k} onChange={() => { setPay(k); setErr(''); }} /><span><b>{h}</b><small>{d}</small></span><em>{e}</em></label>
            {k === 'now' && pay === 'now' && <div className="sb-hours">
              <span id="sb-hl">{t('Maksettavat tunnit', 'Hours to pay')}</span>
              <button type="button" aria-label={t('Puoli tuntia vähemmän', 'Half an hour less')} disabled={hours <= 1} onClick={() => pickHours(hours - 0.5)}>−</button>
              <input aria-labelledby="sb-hl" inputMode="decimal" maxLength={5} value={typed ?? String(hours).replace('.', i ? '.' : ',')} onFocus={(e) => e.target.select()} onChange={(e) => { const n = parseFloat(e.target.value.replace(',', '.')); if (n >= 1) setHours(clampHours(n)); setTyped(e.target.value); }} onBlur={() => setTyped(null)} />
              <button type="button" aria-label={t('Puoli tuntia enemmän', 'Half an hour more')} disabled={hours >= maxHours} onClick={() => pickHours(hours + 0.5)}>+</button>
            </div>}</Fragment>)}
          </div>}
          <label className="mx-consent"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{t('Olen lukenut ', 'I have read the ')}<a href={legalPath(PRIVACY, lang)} target="_blank" rel="noopener">{t('tietosuojaselosteen', 'privacy notice')}</a>{t(' ja hyväksyn ', ' and accept the ')}<a href={legalPath(TERMS, lang)} target="_blank" rel="noopener">{t('palveluehdot', 'terms of service')}</a>.</span></label>
        </>}

        {step === 3 && <p className="sb-min">{isQuote ? t('Tämä on tarjouspyyntö, ei varaus. Aikaa ei varata vielä.', 'This is a quote request, not a booking. No time is reserved yet.') : t('Tämä on varauspyyntö. Varaus on voimassa, kun olemme vahvistaneet tarkan ajan.', 'This is a booking request. It is confirmed once we have agreed the exact time.')}</p>}
        {err && <p className="mx-err" role="alert">{err}</p>}
        <div className="sb-act">
          {step > 1 && <button type="button" className="mx-btn mx-gray" onClick={() => go(step - 1)}>{t('Takaisin', 'Back')}</button>}
          <button type="submit" className="mx-btn mx-or" disabled={busy}>{busy ? t('Lähetetään…', 'Sending…') : step < 3 ? t('Jatka', 'Continue') : isQuote ? t('Pyydä maksuton tarjous', 'Request a free quote') : advance && pk ? t(`Lähetä varauspyyntö ja maksa ${euro(pk.price * advance)}`, `Send booking request and pay ${euro(pk.price * advance)}`) : t('Lähetä varauspyyntö', 'Send booking request')}</button>
        </div>
        <p className="sb-wa">{t('Mieluummin viestillä?', 'Prefer to message?')} <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
      </form>
    </div>
  );
}
