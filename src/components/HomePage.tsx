import { Fragment, useEffect, useState } from 'react';
import { useLanguage, getWhatsAppLink } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';
import { landingPages, getLocalizedPath } from '@/i18n/landing';
import { supabase } from '@/lib/supabase';
import { trackContactConversion } from '@/lib/analytics';
import { goToCheckout } from '@/lib/payment';
import SmartBooking, { FIXED, PACKS, type L, type Preset } from '@/components/SmartBooking';
import { REVIEWS, REVIEWS_URL } from '@/lib/reviews';
import '@/smart.css';

type Q = [string, string, string, string];
const FAQ: Q[] = [
  ['Milloin tuntihinta, milloin kiinteä hinta?', 'When hourly, when a fixed price?', 'Tuntihinta koskee paikallisia muuttoja: esimerkiksi Tampereen sisällä sekä Helsingissä, Espoossa, Vantaalla ja lähikunnissa, myös näiden välillä. Pidemmille reiteille annamme kiinteän hinnan. Voit pyytää kiinteän hinnan myös paikalliseen muuttoon.', 'Hourly rates are for local moves: for example within Tampere, and in Helsinki, Espoo, Vantaa and the nearby towns, also between them. For longer routes we give a fixed price. You can also ask for a fixed price for a local move.'],
  ['Milloin laskutus alkaa ja päättyy?', 'When does billing start and end?', 'Laskutus alkaa, kun saavumme noutopaikalle, ja päättyy, kun purku uudessa osoitteessa on valmis. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot. Paikallisissa muutoissa ei tule erillistä ajomaksua. Pidemmille reiteille annamme kiinteän hinnan, joka sisältää ajon.', 'Billing starts when we arrive at the pickup address and ends when unloading is done at the new address. Minimum 1 hour, then 30-minute steps. For local moves there is no separate travel charge. For longer routes we give a fixed price that includes the driving.'],
  ['Miten maksan?', 'How do I pay?', 'Voit maksaa etukäteen tai muuton jälkeen. Maksutavat ovat kortti, MobilePay, tilisiirto ja käteinen. Jos maksat ensimmäisen tunnin varatessasi, se vähennetään loppulaskusta.', 'You can pay in advance or after the move, by card, MobilePay, bank transfer or cash. If you pay the first hour when booking, it is deducted from the final bill.'],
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

// Match the exact local service page; a substring could pick an intercity route instead.
const AREAS = [
  ['Tampere', '/muuttopalvelu-tampere'],
  ['Hervanta', '/muutto-hervanta'],
  ['Pirkkala', '/muutto-pirkkala'],
  ['Nokia', '/muutto-nokia'],
  ['Ylöjärvi', '/muutto-ylojarvi'],
  ['Lempäälä', '/muutto-lempaala'],
  ['Kangasala', '/muutto-kangasala'],
  ['Helsinki', '/muuttopalvelu-helsinki'],
  ['Espoo', '/muutto-espoo'],
  ['Vantaa', '/muutto-vantaa'],
] as const;

const LOC = ['Tampere', 'Helsinki', 'Espoo', 'Vantaa'];

async function submit(body: Record<string, unknown>) {
  if (!supabase) throw new Error('not configured');
  const { data, error } = await supabase.functions.invoke('submit-quote', { body });
  if (error || data?.success !== true) throw new Error('not saved');
  trackContactConversion();
  if (typeof data.checkout_url === 'string' && data.checkout_url.startsWith('https://buy.stripe.com/')) goToCheckout(data.checkout_url);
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
  const start = (pack?: string) => {
    setPreset((p) => ({ pack, n: p.n + 1 }));
    document.getElementById('varaus')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const services = landingPages.filter((p) => !p.area);
  const loc = [...LOC, t('koko Suomi', 'all of Finland')];
  const wa = getWhatsAppLink(lang as L);

  return (
    <div className="mx" id="home">
      <header className="mx-head"><div className="mx-wrap">
        <a className="mx-logo" translate="no" href="#home"><span>Move<b>X</b> Logistics</span></a>
        <nav className="mx-headlinks" aria-label={t('Päävalikko', 'Main menu')}>
          <a href="#service-list">{t('Palvelut', 'Services')}</a>
          <a href="#pricing">{t('Hinnat', 'Prices')}</a>
          <a href="#how-it-works">{t('Näin toimii', 'How it works')}</a>
          <a href="#faq">{t('UKK', 'FAQ')}</a>
          <a href={fi ? '/blog/' : '/en/blog/'}>{t('Blogi', 'Blog')}</a>
        </nav>
        <div className="mx-lang" role="group" aria-label={t('Kieli', 'Language')}>
          <button type="button" translate="no" className={fi ? 'on' : ''} aria-pressed={fi} onClick={() => setLang('fi')}>FI</button>
          <button type="button" translate="no" className={!fi ? 'on' : ''} aria-pressed={!fi} onClick={() => setLang('en')}>EN</button>
        </div>
        <button type="button" className="mx-btn mx-or mx-hq" onClick={() => start()}>{t('Varaa muutto', 'Book a move')}</button>
      </div></header>

      <section className="mx-hero sb-hero">
        {/* The existing poster is the hero background in CSS. No autoplay download or opening overlay. */}
        <div className="mx-wrap">
          <div className="sb-intro">
            <h1>{t('Muutot ja kuljetukset', 'Moving & transport')} <span className="mx-h1loc">{loc.map((x, n) => <Fragment key={x}><span>{x}{n < loc.length - 1 ? ' ·' : ''}</span>{n < loc.length - 1 ? ' ' : ''}</Fragment>)}</span></h1>
            <p className="sb-from">{t('Alkaen', 'From')} <strong>50 €/h</strong> {t('sis. alv', 'incl. VAT')}</p>
            <p className="sb-from-note">{t('Pakettiauto + kuljettaja 1–2 pienelle tavaralle', 'Van + driver for 1–2 small items')}</p>
            <ul className="mx-ben"><li>{t('Selkeät hinnat, ei yllätyksiä', 'Clear prices, no surprises')}</li><li>{t('Palvelemme joka päivä, myös viikonloppuisin', 'Open every day, weekends too')}</li><li>{t('Huonekalut suojataan muuttopeitteillä', 'Furniture wrapped in moving blankets')}</li></ul>
            <a className="sb-google" href={REVIEWS_URL} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">★★★★★</span>{t('20 viiden tähden arvostelua Googlessa', '20 five-star reviews on Google')}</a>
          </div>
          <div id="contact" className="sb-anchor"><SmartBooking lang={lang as L} preset={preset} onSubmit={submit} /></div>
        </div>
      </section>

      <section className="mx-band" id="pricing"><div className="mx-wrap" id="services">
        <h2>{t('Muuttopalvelun hinnat', 'Moving prices')}</h2>
        <p className="mx-lead">{t('Tuntihinnat paikallisiin muuttoihin, esimerkiksi Tampereen sisällä tai Helsingin, Espoon ja Vantaan välillä.', 'Hourly rates for local moves, for example within Tampere or between Helsinki, Espoo and Vantaa.')}<br />{t('Hinta sisältää alv:n, auton ja polttoaineen. Vähintään 1 tunti, sen jälkeen puolen tunnin tarkkuudella.', 'The price includes VAT, the van and fuel. Minimum 1 hour, then charged per half hour.')}</p>
        <div className="mx-prices">
          {PACKS.map((p) => (
            <button type="button" key={p.value} className={`mx-pc${p.pop ? ' pop' : ''}`} onClick={() => start(p.value)}>
              {p.pop && <span className="sb-tag">{t('Suosittelemme', 'Recommended')}</span>}
              <h3>{p.n[i]}</h3>
              <div className="p">{p.price} € <small>/ h</small></div>
              <div className="u">{p.u[i]}</div>
              <span className="go">{t('Varaa tämä', 'Book this')}</span>
            </button>
          ))}
        </div>
        <div className="sb-long">
          <div><h3>{t('Muutatko kauemmas?', 'Moving further away?')}</h3>
            <p>{t('Kerro reitti ja tavarat, niin saat yhden kiinteän hinnan koko muutolle. Pyyntö on maksuton eikä sido sinua.', 'Tell us the route and items, and you get one fixed price for the whole move. Asking is free and without obligation.')}</p></div>
          <button type="button" className="mx-btn" onClick={() => start(FIXED)}>{t('Pyydä kiinteä hinta', 'Get a fixed price')}</button>
        </div>
      </div></section>

      <section className="mx-band sb-white" id="service-list">
        <div className="mx-wrap">
          <h2>{t('Palvelut', 'Our services')}</h2>
          <div className="sb-service-grid">
            {([
              [t('Kotimuutot', 'Home moves'), t('Yksiöistä omakotitaloihin.', 'From studios to houses.'), [['Tampere', '/muuttopalvelu-tampere'], ['Helsinki', '/muuttopalvelu-helsinki'], ['Espoo', '/muutto-espoo'], ['Vantaa', '/muutto-vantaa']]],
              [t('Pienet muutot', 'Small moves'), t('Opiskelijamuutot ja pienet tavaramäärät.', 'Student moves and small loads.'), [['Tampere', '/pieni-muutto-tampere'], ['Helsinki', '/muuttopalvelu-helsinki']]],
              [t('Huonekalujen kuljetus', 'Furniture transport'), t('IKEA-, Tori.fi- ja myymälänoudot.', 'IKEA, Tori.fi and store pickups.'), [['Tampere', '/huonekalukuljetus-tampere'], ['Helsinki', '/huonekalukuljetus-helsinki']]],
              [t('Kaukomuutot', 'Long-distance moves'), t('Kiinteä hinta koko reitille.', 'One fixed price for the whole route.'), [['Tampere–Helsinki', '/muutto-tampere-helsinki']]],
            ] as [string, string, [string, string][]][]).map(([name, desc, links]) => (
              <div className="sb-service" key={name}>
                <h3>{name}</h3>
                <p>{desc}</p>
                <div className="sb-service-links">{links.map(([city, path]) => <a key={city} href={getLocalizedPath(path, lang)} aria-label={`${name}, ${city}`}>{city}</a>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-band sb-white" id="how-it-works"><div className="mx-wrap" id="why-movex">
        <h2>{t('Näin muutto sujuu', 'How your move goes')}</h2>
        <div className="sb-flow">
          {[
            [PHOTOS[1], t('Kerro muutostasi', 'Tell us about the move'), t('Reitti, päivä ja tavarat lomakkeella. Vie pari minuuttia.', 'Route, date and items in the form. Takes a couple of minutes.')],
            [PHOTOS[2], t('Saat vahvistuksen', 'You get a confirmation'), t('Vahvistamme ajan ja hinnan ennen muuttopäivää.', 'We confirm the time and price before the moving day.')],
            [PHOTOS[0], t('Kuljetamme ja tarvittaessa kannamme', 'We drive and carry when requested'), t('Tavarat suojataan muuttopeitteillä ja kiinnitetään huolellisesti.', 'Your things are wrapped in moving blankets and secured carefully.')],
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
        <div className="mx-areas">{AREAS.map(([name, path]) => <a key={path} href={getLocalizedPath(path, lang)}>{name}</a>)}</div>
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
