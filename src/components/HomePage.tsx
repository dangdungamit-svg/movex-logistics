import { Fragment, useEffect, useState } from 'react';
import { useLanguage, getWhatsAppLink } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';
import { landingPages, getLocalizedPath } from '@/i18n/landing';
import { supabase } from '@/lib/supabase';
import { trackContactConversion } from '@/lib/analytics';
import IntroSplash from '@/components/IntroSplash';
import SmartBooking, { FIXED, PACKS, SlotTaken, type L, type Preset } from '@/components/SmartBooking';
import type { Busy } from '@/lib/slots';
import '@/smart.css';

type Q = [string, string, string, string];
const FAQ: Q[] = [
  ['Milloin tuntihinta, milloin kiinteä hinta?', 'When hourly, when a fixed price?', 'Tuntihinta koskee muuttoja saman kaupungin sisällä Tampereen seudulla ja pääkaupunkiseudulla. Kaikkialle muualle Suomeen annamme kiinteän hinnan. Voit pyytää kiinteän hinnan myös kaupungin sisällä.', 'Hourly prices are for moves inside one city in the Tampere and Helsinki areas. Everywhere else in Finland we give a fixed price. You can also ask for a fixed price inside the city.'],
  ['Milloin laskutus alkaa ja päättyy?', 'When does billing start and end?', 'Laskutus alkaa, kun saavumme noutopaikalle, ja päättyy, kun purku uudessa osoitteessa on valmis. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot. Ei lähtömaksua eikä erillistä ajomaksua.', 'Billing starts when we arrive at the pickup address and ends when unloading is done at the new address. Minimum 1 hour, then 30-minute steps. No start fee and no separate travel charge.'],
  ['Miten maksan?', 'How do I pay?', 'Muuton jälkeen kortilla, MobilePaylla, tilisiirrolla tai käteisellä. Halutessasi voit maksaa ensimmäisen tunnin jo varatessasi, ja se vähennetään loppulaskusta.', 'After the move by card, MobilePay, bank transfer or cash. If you like, you can pay the first hour when booking, and it is deducted from the final bill.'],
  ['Miten tavarani suojataan?', 'How are my things protected?', 'Huonekalut suojataan muuttopeitteillä ja kiinnitetään huolellisesti autoon.', 'Furniture is wrapped in moving blankets and secured carefully in the van.'],
  ['Saanko teiltä muuttolaatikot?', 'Can I get moving boxes?', 'Kyllä. Tuomme laatikot ennen muuttoa ja haemme ne muuton jälkeen. Kerro määrä, niin lisäämme ne tarjoukseen.', 'Yes. We bring the boxes before the move and collect them afterwards. Tell us how many and we add them to your quote.'],
  ['Teettekö muuttoja viikonloppuisin ja pyhinä?', 'Do you move on weekends and holidays?', 'Kyllä, olemme avoinna vuoden jokaisena päivänä.', 'Yes, we are open every day of the year.'],
  ['Voitteko noutaa Tori- tai IKEA-ostoksen?', 'Can you pick up a Tori or IKEA purchase?', 'Kyllä. Valitse lomakkeella ”Yksittäinen tavara” ja anna noutoosoite, niin tuomme sen ovellesi.', 'Yes. Choose “Single item” in the form, give the pickup address and we bring it to your door.'],
];
const PHOTOS = [
  { f: 'work-van', fi: 'Pakettiauto ja muuttomies', en: 'Van and mover on the way' },
  { f: 'work-blankets', fi: 'Muuttopeitteet, hihnat ja kärryt', en: 'Moving blankets, straps and hand truck' },
  { f: 'work-arrival', fi: 'Sovittuun aikaan ovellasi', en: 'At your door at the agreed time' },
];

const AREAS = ['Tampere', 'Hervanta', 'Pirkkala', 'Nokia', 'Ylöjärvi', 'Lempäälä', 'Kangasala', 'Helsinki', 'Espoo', 'Vantaa'];

const REVIEWS_URL = 'https://www.google.com/maps/search/?api=1&query=MoveX+Logistics+Tampere';
// Short excerpts in the customers' own words, read on Google 22.12.2026.
const REVIEWS = [
  ['Todella nopea ja ystävällinen palvelu.', 'Seppo T.'],
  ['Muutto sujui nopeasti, helposti ja luotettavasti.', 'Monika D.'],
  ['Loistava ja edullinen muuttofirma Tampereella.', 'Noor A.'],
  ['Very friendly and affordable service', 'Kapil B.'],
];

const LOC = ['Tampere', 'Helsinki', 'Espoo', 'Vantaa'];

async function loadBusy(): Promise<Busy | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.functions.invoke('availability', { body: {} });
  return !error && data?.ok === true ? data.busy as Busy : null;
}

async function submit(body: Record<string, unknown>) {
  if (!supabase) throw new Error('not configured');
  const { data, error } = await supabase.functions.invoke('submit-quote', { body });
  if (data?.reason === 'slot_taken') throw new SlotTaken();
  if (error || data?.success !== true) throw new Error('not saved');
  trackContactConversion();
  if (typeof data.checkout_url === 'string' && data.checkout_url.startsWith('https://buy.stripe.com/')) window.location.href = data.checkout_url;
}

export default function HomePage() {
  const { lang, setLang } = useLanguage();
  const fi = lang === 'fi';
  const t = (a: string, b: string) => (fi ? a : b);
  const i = fi ? 0 : 1;
  const [preset, setPreset] = useState<Preset>({ n: 0 });
  const [allFaq, setAllFaq] = useState(false);
  const [dock, setDock] = useState(false);
  // The bottom bar stays away while the form is on screen, so it never covers the form's buttons.
  useEffect(() => {
    const el = document.getElementById('varaus')?.parentElement;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setDock(!e.isIntersecting));
    o.observe(el); return () => o.disconnect();
  }, []);
  const [busy, setBusy] = useState<Busy | null>();
  const refresh = () => { loadBusy().catch(() => null).then(setBusy); };
  useEffect(refresh, []);
  const start = (pack?: string) => {
    setPreset((p) => ({ pack, n: p.n + 1 }));
    document.getElementById('varaus')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const services = landingPages.filter((p) => !p.area);
  const areaPages = landingPages.filter((p) => p.area);
  const loc = [...LOC, t('koko Suomi', 'all of Finland')];
  const wa = getWhatsAppLink(lang as L);

  return (
    <div className="mx" id="home">
      <IntroSplash />
      <header className="mx-head"><div className="mx-wrap">
        <a className="mx-logo" href="#home"><span>Move<b>X</b> Logistics</span></a>
        <nav className="mx-headlinks" aria-label={t('Päävalikko', 'Main menu')}>
          <a href="#pricing">{t('Hinnat', 'Prices')}</a>
          <a href="#how-it-works">{t('Näin toimii', 'How it works')}</a>
          <a href="#faq">{t('UKK', 'FAQ')}</a>
          <a href={fi ? '/blog' : '/en/blog/'}>{t('Blogi', 'Blog')}</a>
        </nav>
        <div className="mx-lang" role="group" aria-label={t('Kieli', 'Language')}>
          <button type="button" className={fi ? 'on' : ''} aria-pressed={fi} onClick={() => setLang('fi')}>FI</button>
          <button type="button" className={!fi ? 'on' : ''} aria-pressed={!fi} onClick={() => setLang('en')}>EN</button>
        </div>
        <button type="button" className="mx-btn mx-or mx-hq" onClick={() => start()}>{t('Varaa muutto', 'Book a move')}</button>
      </div></header>

      <section className="mx-hero sb-hero">
        <video autoPlay muted loop playsInline preload="none" poster="/images/hero-road.jpg" aria-hidden="true">
          <source src="/images/hero-road.mp4" type="video/mp4" media="(min-width: 861px)" />
        </video>
        <div className="mx-wrap">
          <div className="sb-intro">
            <h1>{t('Muutot ja kuljetukset', 'Moving & transport')} <span className="mx-h1loc">{loc.map((x, n) => <Fragment key={x}><span>{x}{n < loc.length - 1 ? ' ·' : ''}</span>{n < loc.length - 1 ? ' ' : ''}</Fragment>)}</span></h1>
            <p className="sb-from">{t('Alkaen', 'From')} <strong>50 €/h</strong> {t('sis. alv', 'incl. VAT')}</p>
            <ul className="mx-ben"><li>{t('Ei lähtömaksua, ei ajomaksua', 'No start fee, no travel charge')}</li><li>{t('Maksat vasta muuton jälkeen', 'You pay after the move')}</li><li>{t('Huonekalut suojataan muuttopeitteillä', 'Furniture wrapped in moving blankets')}</li></ul>
            <a className="sb-google" href={REVIEWS_URL} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">★★★★★</span>{t('20 viiden tähden arvostelua Googlessa', '20 five-star reviews on Google')}</a>
          </div>
          <div id="contact" className="sb-anchor"><SmartBooking lang={lang as L} preset={preset} busy={busy} onSubmit={(body) => submit(body).catch((e) => { if (e instanceof SlotTaken) refresh(); throw e; })} /></div>
        </div>
      </section>

      <section className="mx-band" id="pricing"><div className="mx-wrap" id="services">
        <h2>{t('Tuntihinnat kaupungin sisällä', 'Hourly prices inside the city')}</h2>
        <p className="mx-lead">{t('Tampereen seudulla ja pääkaupunkiseudulla. Hinnat sisältävät alv 25,5 %, auton ja polttoaineen. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot.', 'In the Tampere and Helsinki areas. Prices include VAT 25.5 %, the van and fuel. Minimum 1 hour, then 30-minute steps.')}</p>
        <div className="mx-prices">
          {PACKS.map((p) => (
            <button type="button" key={p.value} className={`mx-pc${p.pop ? ' pop' : ''}`} onClick={() => start(p.value)}>
              {p.pop && <span className="sb-tag">{t('Suosituin', 'Most booked')}</span>}
              <h3>{p.n[i]}</h3>
              <div className="p">{p.price} € <small>/ h</small></div>
              <div className="u">{p.u[i]}</div>
              <span className="go">{t('Varaa tämä', 'Book this')}</span>
            </button>
          ))}
        </div>
        <div className="sb-long">
          <div><h3>{t('Muutto toiselle paikkakunnalle tai koko muutto yhdellä hinnalla', 'Moving to another town, or one price for the whole move')}</h3>
            <p>{t('Kerro reitti ja tavarat, niin lähetämme kiinteän hinnan. Pyyntö on maksuton eikä sido sinua.', 'Tell us the route and items and we send a fixed price. Asking is free and without obligation.')}</p></div>
          <button type="button" className="mx-btn" onClick={() => start(FIXED)}>{t('Pyydä kiinteä hinta', 'Get a fixed price')}</button>
        </div>
      </div></section>

      <section className="mx-band sb-white" id="how-it-works"><div className="mx-wrap" id="why-movex">
        <h2>{t('Näin muutto sujuu', 'How your move goes')}</h2>
        <div className="sb-flow">
          {[
            [PHOTOS[1], t('Kerro muutostasi', 'Tell us about the move'), t('Reitti, päivä ja tavarat lomakkeella. Vie pari minuuttia.', 'Route, date and items in the form. Takes a couple of minutes.')],
            [PHOTOS[2], t('Saat vahvistuksen', 'You get a confirmation'), t('Vahvistamme ajan ja hinnan ennen muuttopäivää.', 'We confirm the time and price before the moving day.')],
            [PHOTOS[0], t('Me kannamme ja ajamme', 'We carry and drive'), t('Tavarat suojataan ja kiinnitetään. Maksat, kun työ on valmis.', 'Your things are wrapped and secured. You pay when the job is done.')],
          ].map(([ph, h, p]) => { const x = ph as (typeof PHOTOS)[number]; return (
            <article key={h as string}>
              <img src={`/images/${x.f}-800w.webp`} srcSet={`/images/${x.f}-480w.webp 480w, /images/${x.f}-800w.webp 800w`} sizes="(min-width: 760px) 370px, 92vw" alt={fi ? x.fi : x.en} width={800} height={600} loading="lazy" decoding="async" />
              <h3>{h as string}</h3><p>{p as string}</p>
            </article>); })}
        </div>
      </div></section>

      <section className="mx-band sb-navy" id="reviews"><div className="mx-wrap">
        <div className="sb-revh"><div><div className="mx-stars" aria-hidden="true">★★★★★</div><h2>{t('20 viiden tähden arvostelua Googlessa', '20 five-star reviews on Google')}</h2></div>
          <a className="mx-btn" href={REVIEWS_URL} target="_blank" rel="noopener noreferrer">{t('Lue kaikki arvostelut', 'Read all reviews')}</a></div>
        <div className="sb-revs">{REVIEWS.map(([q, who]) => <blockquote key={who}>“{q}”<cite>{who}</cite></blockquote>)}</div>
        <p className="sb-revn">{t('Poimintoja Google-arvosteluistamme. Emme ole erikseen varmistaneet arvostelijoita.', 'Excerpts from our Google reviews. We have not separately verified the reviewers.')}</p>
      </div></section>

      <section className="mx-band" id="faq"><div className="mx-wrap sb-faq">
        <div><h2>{t('Usein kysyttyä', 'Common questions')}</h2>
          <p className="mx-lead">{t('Etkö löytänyt vastausta? Kysy suoraan.', 'Did not find the answer? Ask us directly.')}</p>
          <div className="mx-row"><a className="mx-btn mx-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a><a className="mx-btn mx-gray" href={COMPANY.phoneHref}>{COMPANY.phone}</a></div></div>
        <div>
          {FAQ.map((q, n) => <details key={q[1]} hidden={!allFaq && n > 4}><summary>{q[i]}</summary><p>{q[i + 2]}</p></details>)}
          {!allFaq && <button type="button" className="sb-pay sb-more" onClick={() => setAllFaq(true)}>{t('Näytä kaikki kysymykset', 'Show all questions')}</button>}
        </div>
      </div>
      <div className="mx-wrap sb-links">
        <h3>{t('Palvelemme', 'Where we work')}</h3>
        <div className="mx-areas">{AREAS.map((a) => { const page = areaPages.find((p) => p.navLabel.fi.toLowerCase().includes(a.toLowerCase())); return page ? <a key={a} href={getLocalizedPath(page.path, lang)}>{a}</a> : <span key={a}>{a}</span>; })}</div>
        <details><summary>{t('Kaikki palvelut', 'All services')}</summary><div className="mx-areas">{services.map((p) => <a key={p.path} href={getLocalizedPath(p.path, lang)}>{p.navLabel[lang]}</a>)}</div></details>
      </div></section>

      <nav className={`sb-dock${dock ? ' on' : ''}`} aria-label={t('Pikavalinnat', 'Quick actions')}>
        <button type="button" className="mx-btn mx-or" onClick={() => start()}>{t('Varaa', 'Book')}</button>
        <a className="mx-btn mx-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="mx-btn mx-gray" href={COMPANY.phoneHref}>{t('Soita', 'Call')}</a>
      </nav>
    </div>
  );
}
