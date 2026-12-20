import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { COMPANY, WHATSAPP_NUMBER } from '@/i18n/translations';
import { supabase } from '@/lib/supabase';
import { trackContactConversion } from '@/lib/analytics';
import { landingPages, getLocalizedPath } from '@/i18n/landing';
import IntroSplash from '@/components/IntroSplash';

type L = 'fi' | 'en';

// Service values must match the allowed list in supabase/functions/submit-quote.
const PACKS = [
  { value: 'Van + Driver — €50/h, VAT included', movers: 0, price: 50, en: 'Van + driver', fi: 'Pakettiauto + kuljettaja', ue: 'Single items & pickups', uf: 'Yksittäiset tavarat ja noudot' },
  { value: 'Van + Driver + 1 mover — €75/h, VAT included', movers: 1, price: 75, en: '1 mover + van', fi: '1 muuttomies + auto', ue: 'Small moves', uf: 'Pienet muutot' },
  { value: 'Van + Driver + 2 movers — €100/h, VAT included', movers: 2, price: 100, en: '2 movers + van', fi: '2 muuttomiestä + auto', ue: 'Apartments — most booked', uf: 'Asunnot — suosituin', pop: true },
  { value: 'Van + Driver + 3 movers — €125/h, VAT included', movers: 3, price: 125, en: '3 movers + van', fi: '3 muuttomiestä + auto', ue: 'Houses & heavy items', uf: 'Talot ja raskaat tavarat' },
];
const FIXED = 'Fixed offer — quote requested';

const SVC: [string, string][] = [
  ['Home move', 'Muutto'],
  ['Furniture / item', 'Huonekalu / tavara'],
  ['Store or Marketplace pickup', 'Kauppa- tai Tori-nouto'],
  ['Business / long distance', 'Yritys / kaukokuljetus'],
];

const TIMES: { v: string | null; en: string; fi: string }[] = [
  { v: '09:00', en: 'Morning', fi: 'Aamupäivä' },
  { v: '13:00', en: 'Afternoon', fi: 'Iltapäivä' },
  { v: '17:00', en: 'Evening', fi: 'Ilta' },
  { v: null, en: 'Flexible', fi: 'Joustava' },
];

const FAQ: [string, string, string, string][] = [
  ['Mitä tuntihinta sisältää?', 'What is included in the hourly price?', 'Auto, polttoaine ja valitsemasi miehistö, alv 25,5 % sisältyy. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot.', 'Van, fuel and the crew you choose, VAT 25.5 % included. Minimum 1 hour, then 30-minute steps.'],
  ['Voinko saada kiinteän hinnan?', 'Can I get one fixed price instead?', 'Kyllä. Lähetä osoitteet ja tavarat, niin vahvistamme kokonaishinnan ennen työtä.', 'Yes. Send the addresses and items and we confirm one total price before the job.'],
  ['Ovatko tavarani suojattu?', 'Are my things protected?', 'Kyllä. Huonekalut suojataan muuttopeitteillä ja kiinnitetään huolellisesti autoon.', 'Yes. Furniture is wrapped in moving blankets and secured carefully in the van.'],
  ['Työskenteletkö iltaisin ja viikonloppuisin?', 'Do you work evenings and weekends?', 'Kyllä, päivittäin 07–21. Muista ajoista kysy WhatsAppissa.', 'Yes, daily 07–21. Ask on WhatsApp for other times.'],
  ['Voitteko noutaa Tori.fi- tai IKEA-ostoksen?', 'Can you pick up a Tori.fi or IKEA purchase?', 'Kyllä — lähetä noutoosoite, niin tuomme sen ovellesi.', 'Yes — send the pickup address and we bring it to your door.'],
  ['Teettekö kaukokuljetuksia?', 'Do you do long-distance moves?', 'Kyllä, koko Suomeen. Hinnoittelemme reitin ja työmäärän mukaan kiinteällä tarjouksella.', 'Yes, across Finland. Priced as a fixed quote based on the route and workload.'],
];

const PHOTOS = [
  { f: 'work-van', fi: 'Pakettiauto ja muuttomies', en: 'Van and mover on the way' },
  { f: 'work-blankets', fi: 'Muuttopeitteet, hihnat ja kärryt', en: 'Moving blankets, straps and hand truck' },
  { f: 'work-arrival', fi: 'Sovittuun aikaan ovellasi', en: 'At your door at the agreed time' },
];

const AREAS = ['Tampere', 'Hervanta', 'Pirkkala', 'Nokia', 'Ylöjärvi', 'Lempäälä', 'Kangasala', 'Helsinki', 'Espoo', 'Vantaa'];

const T = {
  cta: ['Pyydä tarjous', 'Get a quote'],
  h1: ['Muutot ja kuljetukset', 'Moving & transport'],
  h1loc: ['Tampere · Helsinki · Espoo · Vantaa · koko Suomi', 'Tampere · Helsinki · Espoo · Vantaa · all of Finland'],
  b1: ['Auto ja muuttomiehet sovittuun aikaan', 'Van and movers at the agreed time'],
  b2: ['Huonekalut suojataan muuttopeitteillä', 'Furniture wrapped in moving blankets'],
  b3: ['Selkeä tuntihinta — tai kiinteä hinta', 'Clear hourly price — or one fixed price'],
  from: ['Alkaen', 'From'], vat: ['sis. alv', 'VAT incl.'],
  r: ['5,0 · 6 Google-arvostelua', '5.0 · 6 Google reviews'],
  open: ['Avoinna päivittäin 07–21', 'Open daily 07–21'],
  area: ['Tampere ja koko Suomi', 'Tampere & all of Finland'],
  qqh: ['Pikatarjous', 'Quick quote'], qqn: ['Kolme kenttää — vastaamme hinnalla.', 'Three fields — we reply with a price.'],
  lfrom: ['Mistä', 'From address'], lto: ['Minne', 'To address'], ldate: ['Päivä', 'Date'], cont: ['Jatka', 'Continue'],
  ph: ['Tuntihinnat', 'Hourly prices'],
  pl: ['Kaikki hinnat sis. alv 25,5 %. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot.', 'All prices include VAT 25.5 %. Minimum 1 hour, then billed in 30-minute steps.'],
  pn: ['Kaukokuljetukset ja yrityskuljetukset: kiinteä tarjous.', 'Long-distance across Finland and business transport: fixed quote.'],
  go: ['Varaa →', 'Book this →'],
  gh: ['Näin hoidamme muuttosi', 'How we handle your move'],
  hh: ['Näin se toimii', 'How it works'], hl: ['Kolme vaihetta, yleensä yhdellä viestillä.', 'Three steps, usually done in one message.'],
  s1: ['Kerro työstä', 'Tell us the job'], s1p: ['Mistä, minne, milloin ja mitä — lomakkeella tai WhatsAppilla.', 'From, to, date and what to move — by form or WhatsApp.'],
  s2: ['Saat hinnan', 'Get your price'], s2p: ['Tunti- tai kiinteä hinta, vahvistetaan ennen aloitusta.', 'Hourly or fixed, confirmed before we start.'],
  s3: ['Hoidamme muuton', 'We do the move'], s3p: ['Ajallaan, tavarat suojattuina, ovelta ovelle.', 'On time, goods wrapped and secured, door to door.'],
  rn: ['6 arvostelua Googlessa', '6 reviews on Google'], rall: ['Lue kaikki arvostelut →', 'Read all reviews →'],
  fh: ['Kysymyksiä', 'Questions'], fl: ['Napauta kysymystä nähdäksesi vastauksen.', 'Tap a question to see the answer.'],
  more: ['Palvelut tarkemmin', 'Services in detail'],
  nprices: ['Hinnat', 'Prices'], nhow: ['Näin toimii', 'How it works'], nfaq: ['UKK', 'FAQ'], nblog: ['Blogi', 'Blog'],
  step: ['Vaihe', 'Step'], lsv: ['Mitä tarvitset?', 'What do you need?'], lpk: ['Paketti', 'Package'],
  fixed: ['Kiinteä hinta', 'Fixed price quote'],
  lfl: ['Kerros', 'Floor'], llift: ['Hissi', 'Lift'], ltime: ['Toivottu aika', 'Preferred time'],
  err1: ['Täytä molemmat osoitteet ja päivä.', 'Please fill in both addresses and the date.'],
  next: ['Seuraava', 'Next'], back: ['Takaisin', 'Back'],
  lname: ['Nimi', 'Your name'], lph: ['Puhelin', 'Phone'], lem: ['Sähköposti', 'Email'],
  lmsg: ['Mitä muutetaan? (valinnainen)', 'What are we moving? (optional)'], msgph: ['esim. kaksio, sohva, 15 laatikkoa', 'e.g. 2-room flat, sofa, 15 boxes'],
  err2: ['Lisää nimi, puhelin, toimiva sähköposti ja hyväksy tietojen käsittely.', 'Please add your name, phone, a valid email and tick the consent box.'],
  send: ['Lähetä pyyntö', 'Send request'], sending: ['Lähetetään…', 'Sending…'],
  pay: ['Maksa ennakko ja varaa', 'Pay deposit & book'],
  fnote: ['Maksuton, ei sitoumusta. Vastaamme hinnalla.', 'Free, no obligation. We reply with a price.'],
  okh: ['Pyyntö lähetetty', 'Request sent'], okp: ['Kiitos! Vastaamme pian hinnalla ja vahvistuksella.', 'Thank you! We will reply soon with a price and confirmation.'],
  okwa: ['Lähetä myös WhatsAppilla', 'Also send on WhatsApp'],
  saveErr: ['Lähetys epäonnistui. Kokeile uudelleen tai lähetä WhatsApp-viesti.', 'Sending failed. Please try again or message us on WhatsApp.'],
  close: ['Sulje', 'Close'],
} satisfies Record<string, [string, string]>;

function useT(lang: L) {
  return (k: keyof typeof T) => T[k][lang === 'fi' ? 0 : 1];
}

interface Init { pack?: string; from?: string; to?: string; date?: string }

function QuoteSheet({ lang, init, onClose }: { lang: L; init: Init; onClose: () => void }) {
  const t = useT(lang);
  const fi = lang === 'fi';
  const [step, setStep] = useState(1);
  const [svc, setSvc] = useState(0);
  const [pack, setPack] = useState(init.pack ?? PACKS[2].value);
  const [f, setF] = useState({ from: init.from ?? '', to: init.to ?? '', ff: '', tf: '', fl: false, tl: false, date: init.date ?? '', time: '0', name: '', phone: '', email: '', msg: '', website: '', consent: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => firstRef.current?.focus(), 50);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const pk = PACKS.find((p) => p.value === pack);
  const floorTxt = (n: string, lift: boolean) => `${fi ? 'kerros' : 'floor'} ${n || '0'}${lift ? (fi ? ', hissi' : ', lift') : ''}`;

  function message() {
    const tm = TIMES[+f.time];
    return [
      `${fi ? 'Palvelu' : 'Service'}: ${SVC[svc][fi ? 1 : 0]}`,
      `${fi ? 'Paketti' : 'Package'}: ${pk ? `${pk[lang]} — €${pk.price}/h` : t('fixed')}`,
      `${fi ? 'Mistä' : 'From'}: ${f.from} (${floorTxt(f.ff, f.fl)})`,
      `${fi ? 'Minne' : 'To'}: ${f.to} (${floorTxt(f.tf, f.tl)})`,
      `${fi ? 'Päivä' : 'Date'}: ${f.date} (${tm[lang]})`,
      `${fi ? 'Nimi' : 'Name'}: ${f.name}`,
      `${fi ? 'Yhteys' : 'Contact'}: ${f.phone} / ${f.email}`,
      f.msg ? `${fi ? 'Tavarat' : 'Items'}: ${f.msg}` : '',
    ].filter(Boolean).join('\n');
  }

  function next() {
    if (!f.from.trim() || !f.to.trim() || !f.date) { setErr(t('err1')); return; }
    setErr(''); setStep(2);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) { next(); return; }
    const payOnline = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'pay' && !!pk;
    if (f.name.trim().length < 2 || !f.phone.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()) || !f.consent) { setErr(t('err2')); return; }
    setErr('');
    const text = message();
    if (!supabase) { setErr(t('saveErr')); return; }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('submit-quote', { body: {
        name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(),
        service: pk ? pk.value : FIXED,
        pickup_location: `${f.from.trim()} (${floorTxt(f.ff, f.fl)})`.slice(0, 300),
        destination: `${f.to.trim()} (${floorTxt(f.tf, f.tl)})`.slice(0, 300),
        preferred_date: f.date, preferred_time: TIMES[+f.time].v,
        number_of_movers: pk ? pk.movers : null, number_of_rooms: null,
        large_items: f.msg.trim() || null, elevator_available: null, stairs: null, parking_info: null,
        message: text.slice(0, 4000), consent: true, website: f.website,
        pay_online: payOnline, lang, return_path: window.location.pathname,
      } });
      if (error || data?.success !== true) throw new Error('not saved');
      trackContactConversion();
      if (payOnline && typeof data?.checkout_url === 'string' && data.checkout_url.startsWith('https://buy.stripe.com/')) {
        window.location.href = data.checkout_url;
        return;
      }
      setDone(text);
    } catch (ex) {
      console.error(ex); setErr(t('saveErr'));
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-sheet" role="dialog" aria-modal="true" aria-labelledby="mx-sh-t" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mx-box">
        {done ? (
          <div className="mx-ok">
            <div style={{ textAlign: 'right' }}><button type="button" className="mx-x" onClick={onClose} aria-label={t('close')}>×</button></div>
            <div className="c">✓</div>
            <h2 id="mx-sh-t">{t('okh')}</h2>
            <p className="mx-note">{t('okp')}</p>
            <a className="mx-btn mx-wa" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(done)}`} target="_blank" rel="noopener noreferrer">{t('okwa')}</a>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="mx-top"><h2 id="mx-sh-t">{t('cta')}</h2><button type="button" className="mx-x" onClick={onClose} aria-label={t('close')}>×</button></div>
            <p className="mx-note" style={{ margin: '0 0 12px' }}>{t('step')} {step} / 2</p>
            {step === 1 ? (
              <>
                <div className="mx-f"><span className="mx-lbl">{t('lsv')}</span>
                  <div className="mx-seg">{SVC.map((s, i) => <button type="button" key={s[0]} className={i === svc ? 'on' : ''} onClick={() => setSvc(i)}>{s[fi ? 1 : 0]}</button>)}</div>
                </div>
                <div className="mx-f"><label htmlFor="mx-pk">{t('lpk')}</label>
                  <select id="mx-pk" value={pack} onChange={(e) => setPack(e.target.value)}>
                    {PACKS.map((p) => <option key={p.value} value={p.value}>{p[lang]} — €{p.price}/h</option>)}
                    <option value={FIXED}>{t('fixed')}</option>
                  </select>
                </div>
                <div className="mx-f"><label htmlFor="mx-from">{t('lfrom')}</label><input ref={firstRef} id="mx-from" value={f.from} onChange={(e) => set('from', e.target.value)} placeholder="Hervanta, Tampere" autoComplete="street-address" maxLength={250} /></div>
                <div className="mx-g3">
                  <div className="mx-f"><label htmlFor="mx-ff">{t('lfl')}</label><input id="mx-ff" inputMode="numeric" value={f.ff} onChange={(e) => set('ff', e.target.value)} placeholder="0" maxLength={3} /></div>
                  <div className="mx-f"><label className="mx-ck"><input type="checkbox" checked={f.fl} onChange={(e) => set('fl', e.target.checked)} /> {t('llift')}</label></div>
                </div>
                <div className="mx-f"><label htmlFor="mx-to">{t('lto')}</label><input id="mx-to" value={f.to} onChange={(e) => set('to', e.target.value)} placeholder="Kaleva, Tampere" maxLength={250} /></div>
                <div className="mx-g3">
                  <div className="mx-f"><label htmlFor="mx-tf">{t('lfl')}</label><input id="mx-tf" inputMode="numeric" value={f.tf} onChange={(e) => set('tf', e.target.value)} placeholder="0" maxLength={3} /></div>
                  <div className="mx-f"><label className="mx-ck"><input type="checkbox" checked={f.tl} onChange={(e) => set('tl', e.target.checked)} /> {t('llift')}</label></div>
                </div>
                <div className="mx-g2">
                  <div className="mx-f"><label htmlFor="mx-date">{t('ldate')}</label><input id="mx-date" type="date" value={f.date} onChange={(e) => set('date', e.target.value)} /></div>
                  <div className="mx-f"><label htmlFor="mx-time">{t('ltime')}</label>
                    <select id="mx-time" value={f.time} onChange={(e) => set('time', e.target.value)}>{TIMES.map((x, i) => <option key={x.en} value={i}>{x[lang]}</option>)}</select>
                  </div>
                </div>
                {err && <p className="mx-err" role="alert">{err}</p>}
                <button type="submit" className="mx-btn mx-or" style={{ width: '100%' }}>{t('next')}</button>
              </>
            ) : (
              <>
                <div className="mx-f"><label htmlFor="mx-name">{t('lname')}</label><input id="mx-name" autoFocus value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={120} /></div>
                <div className="mx-g2">
                  <div className="mx-f"><label htmlFor="mx-ph">{t('lph')}</label><input id="mx-ph" type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="+358…" maxLength={40} /></div>
                  <div className="mx-f"><label htmlFor="mx-em">{t('lem')}</label><input id="mx-em" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={254} /></div>
                </div>
                <div className="mx-f"><label htmlFor="mx-msg">{t('lmsg')}</label><textarea id="mx-msg" rows={2} value={f.msg} onChange={(e) => set('msg', e.target.value)} placeholder={t('msgph')} maxLength={1500} /></div>
                <label style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website', e.target.value)} /></label>
                <label className="mx-consent"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{fi ? 'Hyväksyn henkilötietojeni käsittelyn tähän tarjouspyyntöön vastaamiseksi.' : 'I consent to the processing of my personal data to respond to this quote request.'}</span></label>
                {err && <p className="mx-err" role="alert">{err}</p>}
                <button type="submit" value="direct" className="mx-btn mx-or" style={{ width: '100%' }} disabled={busy}>{busy ? t('sending') : t('send')}</button>
                {pk && <button type="submit" value="pay" className="mx-btn mx-wa" style={{ width: '100%', marginTop: 8 }} disabled={busy}>{t('pay')}</button>}
                <button type="button" className="mx-btn mx-gray" style={{ width: '100%', marginTop: 8 }} onClick={() => { setErr(''); setStep(1); }}>{t('back')}</button>
                <p className="mx-note" style={{ textAlign: 'center' }}>{t('fnote')}</p>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { lang, setLang } = useLanguage();
  const t = useT(lang);
  const fi = lang === 'fi';
  const [sheet, setSheet] = useState<Init | null>(null);
  const [qq, setQq] = useState({ from: '', to: '', date: '' });
  const [paid, setPaid] = useState<'' | 'success' | 'cancelled'>('');
  const home = fi ? '/' : '/en/';

  useEffect(() => {
    // Old links (/#contact, /#quote) and the mobile bar's quote button open the form.
    const check = () => {
      const h = window.location.hash;
      if (h === '#contact' || h === '#quote') setSheet({});
    };
    check();
    const params = new URLSearchParams(window.location.search);
    const pay = params.get('payment');
    if (pay === 'success' || pay === 'cancelled') {
      setPaid(pay);
      params.delete('payment');
      const q = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (q ? '?' + q : '') + window.location.hash);
    }
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  const close = () => {
    setSheet(null);
    if (window.location.hash === '#contact' || window.location.hash === '#quote') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };
  const open = (init: Init = {}) => setSheet(init);
  const services = landingPages.filter((p) => !p.area);
  const areaPages = landingPages.filter((p) => p.area);

  return (
    <div className="mx" id="home">
      <IntroSplash />
      <header className="mx-head"><div className="mx-wrap">
        <a className="mx-logo" href={home}><span>Move<b>X</b> Logistics</span></a>
        <nav className="mx-headlinks" aria-label={fi ? 'Päävalikko' : 'Main menu'}>
          <a href="#pricing">{t('nprices')}</a>
          <a href="#how-it-works">{t('nhow')}</a>
          <a href="#faq">{t('nfaq')}</a>
          <a href={fi ? '/blog' : '/en/blog/'}>{t('nblog')}</a>
        </nav>
        <div className="mx-lang" role="group" aria-label={fi ? 'Kieli' : 'Language'}>
          <button type="button" className={fi ? 'on' : ''} onClick={() => setLang('fi')}>FI</button>
          <button type="button" className={!fi ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <button type="button" className="mx-btn mx-or mx-hq" onClick={() => open()}>{t('cta')}</button>
      </div></header>

      {paid && (
        <div role="status" style={{ background: paid === 'success' ? '#e6f7ee' : '#fff4d6', padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>
          {paid === 'success'
            ? (fi ? 'Maksu vastaanotettu — varauksesi on vahvistettu. Otamme pian yhteyttä.' : 'Payment received — your booking is confirmed. We will contact you soon.')
            : (fi ? 'Maksu peruttiin. Voit lähettää pyynnön uudelleen tai kirjoittaa WhatsAppissa.' : 'Payment was cancelled. You can send the request again or message us on WhatsApp.')}
        </div>
      )}
      <section className="mx-hero">
        <video autoPlay muted loop playsInline preload="metadata" poster="/images/hero-road.jpg" aria-hidden="true">
          <source src="/images/hero-road-720.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/images/hero-road.mp4" type="video/mp4" />
        </video>
        <div className="mx-wrap">
          <div>
            <h1>{t('h1')} <span className="mx-h1loc">{t('h1loc').split(' · ').map((x, i, arr) => <Fragment key={x}><span>{x}{i < arr.length - 1 ? ' ·' : ''}</span>{i < arr.length - 1 ? ' ' : ''}</Fragment>)}</span></h1>
            <ul className="mx-ben"><li>{t('b1')}</li><li>{t('b2')}</li><li>{t('b3')}</li></ul>
            <div className="mx-chip"><span>{t('from')}</span><strong>€50</strong><span>/ h · {t('vat')}</span></div>
            <div className="mx-row">
              <button type="button" className="mx-btn mx-or" onClick={() => open()}>{t('cta')}</button>
              <a className="mx-btn mx-wa" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
            <div className="mx-trust"><span>★ {t('r')}</span><span>{t('open')}</span><span>{t('area')}</span></div>
          </div>
          <form className="mx-qq" onSubmit={(e) => { e.preventDefault(); open({ ...qq, pack: PACKS[2].value }); }}>
            <h2>{t('qqh')}</h2>
            <p className="mx-note">{t('qqn')}</p>
            <div className="mx-f"><label htmlFor="mx-q-from">{t('lfrom')}</label><input id="mx-q-from" value={qq.from} onChange={(e) => setQq({ ...qq, from: e.target.value })} placeholder="Hervanta, Tampere" /></div>
            <div className="mx-f"><label htmlFor="mx-q-to">{t('lto')}</label><input id="mx-q-to" value={qq.to} onChange={(e) => setQq({ ...qq, to: e.target.value })} placeholder="Kaleva, Tampere" /></div>
            <div className="mx-f"><label htmlFor="mx-q-date">{t('ldate')}</label><input id="mx-q-date" type="date" value={qq.date} onChange={(e) => setQq({ ...qq, date: e.target.value })} /></div>
            <button type="submit" className="mx-btn mx-or" style={{ width: '100%' }}>{t('cont')}</button>
          </form>
        </div>
      </section>

      <section className="mx-band" id="pricing"><div className="mx-wrap" id="services">
        <h2>{t('ph')}</h2>
        <p className="mx-lead">{t('pl')}</p>
        <div className="mx-prices">
          {PACKS.map((p) => (
            <button type="button" key={p.value} className={`mx-pc${p.pop ? ' pop' : ''}`} onClick={() => open({ pack: p.value })}>
              <h3>{p[lang]}</h3>
              <div className="p">€{p.price} <small>/ h</small></div>
              <div className="u">{fi ? p.uf : p.ue}</div>
              <span className="go">{t('go')}</span>
            </button>
          ))}
        </div>
        <p className="mx-note" style={{ marginTop: 14 }}>{t('pn')}</p>
      </div></section>

      <section className="mx-band mx-photos" id="gallery" style={{ paddingTop: 0 }}><div className="mx-wrap">
        <h2>{t('gh')}</h2>
        <div className="mx-ph">
          {PHOTOS.map((p) => (
            <figure key={p.f}>
              <img src={`/images/${p.f}-800w.webp`} srcSet={`/images/${p.f}-480w.webp 480w, /images/${p.f}-800w.webp 800w`} sizes="(min-width: 900px) 380px, 80vw" alt={fi ? p.fi : p.en} width={800} height={600} loading="lazy" decoding="async" />
              <figcaption>{fi ? p.fi : p.en}</figcaption>
            </figure>
          ))}
        </div>
      </div></section>

      <section className="mx-band" id="how-it-works" style={{ background: '#fff' }}><div className="mx-wrap mx-two" id="why-movex">
        <div>
          <h2>{t('hh')}</h2>
          <p className="mx-lead">{t('hl')}</p>
          <div className="mx-steps">
            <div className="mx-st"><h3>{t('s1')}</h3><p>{t('s1p')}</p></div>
            <div className="mx-st"><h3>{t('s2')}</h3><p>{t('s2p')}</p></div>
            <div className="mx-st"><h3>{t('s3')}</h3><p>{t('s3p')}</p></div>
          </div>
        </div>
        <div className="mx-rev" id="reviews">
          <div className="mx-score"><b>{fi ? '5,0' : '5.0'}</b><div><div className="mx-stars" aria-hidden="true">★★★★★</div><div className="mx-note">{t('rn')}</div></div></div>
          <blockquote>“Very friendly and affordable service”<cite>Kapil B. · Google</cite></blockquote>
          <blockquote>“Recommended 👌🏻”<cite>DilliRaj G. · Google</cite></blockquote>
          <a href="https://www.google.com/maps/search/?api=1&query=MoveX+Logistics+Tampere" target="_blank" rel="noopener noreferrer">{t('rall')}</a>
        </div>
      </div></section>

      <section className="mx-band" id="faq"><div className="mx-wrap" style={{ maxWidth: 820 }}>
        <h2>{t('fh')}</h2>
        <p className="mx-lead">{t('fl')}</p>
        {FAQ.map((q) => (
          <details key={q[1]}><summary>{fi ? q[0] : q[1]}</summary><p>{fi ? q[2] : q[3]}</p></details>
        ))}
        <details>
          <summary>{t('more')}</summary>
          <div className="mx-areas" style={{ padding: '0 18px 16px', marginTop: 0 }}>
            {services.map((p) => <a key={p.path} href={getLocalizedPath(p.path, lang)}>{p.navLabel[lang]}</a>)}
          </div>
        </details>
        <div className="mx-areas">
          {AREAS.map((a) => {
            const page = areaPages.find((p) => p.navLabel.fi.toLowerCase().includes(a.toLowerCase()));
            return page ? <a key={a} href={getLocalizedPath(page.path, lang)}>{a}</a> : <span key={a}>{a}</span>;
          })}
        </div>
        <p className="mx-note" style={{ marginTop: 18 }}>{COMPANY.phone} · {COMPANY.email}</p>
      </div></section>

      {sheet && <QuoteSheet lang={lang} init={sheet} onClose={close} />}
    </div>
  );
}
