import { Fragment, useEffect, useRef, useState } from 'react';
import { useLanguage, getWhatsAppLink } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';
import { servicesPath } from '@/i18n/servicesPage';
import { supabase } from '@/lib/supabase';
import { trackContactConversion } from '@/lib/analytics';
import { goToCheckout } from '@/lib/payment';
import IntroSplash from '@/components/IntroSplash';
import SmartBooking, { FIXED, PACKS, type L, type Preset } from '@/components/SmartBooking';
import { pickClip, snowExpected } from '@/lib/heroClips';
import { REVIEWS, REVIEWS_URL } from '@/lib/reviews';

type Q = [string, string, string, string];
const FAQ: Q[] = [
  ['Milloin laskutus alkaa ja päättyy?', 'When does billing start and end?', 'Laskutus alkaa, kun saavumme noutopaikalle, ja päättyy, kun purku uudessa osoitteessa on valmis. Vähintään 1 tunti, sen jälkeen 30 minuutin jaksot. Saman kaupungin sisällä ei tule erillistä ajomaksua. Kaupungista toiseen annamme kiinteän hinnan, joka sisältää ajon.', 'Billing starts when we arrive at the pickup address and ends when unloading is done at the new address. Minimum 1 hour, then 30-minute steps. Within the same city there is no separate travel charge. Between cities we give a fixed price that includes the driving.'],
  ['Miten maksan?', 'How do I pay?', 'Voit maksaa etukäteen tai muuton jälkeen. Maksutavat ovat kortti, MobilePay, tilisiirto ja käteinen. Jos maksat ensimmäisen tunnin varatessasi, se vähennetään loppulaskusta.', 'You can pay in advance or after the move, by card, MobilePay, bank transfer or cash. If you pay the first hour when booking, it is deducted from the final bill.'],
  ['Miten tavarani suojataan?', 'How are my things protected?', 'Huonekalut suojataan muuttopeitteillä ja kiinnitetään huolellisesti autoon.', 'Furniture is wrapped in moving blankets and secured carefully in the van.'],
  ['Saanko teiltä muuttolaatikot?', 'Can I get moving boxes?', 'Kyllä. Tuomme laatikot ennen muuttoa ja haemme ne muuton jälkeen. Kerro määrä, niin lisäämme ne tarjoukseen.', 'Yes. We bring the boxes before the move and collect them afterwards. Tell us how many and we add them to your quote.'],
  ['Voitteko noutaa Tori- tai IKEA-ostoksen?', 'Can you pick up a Tori or IKEA purchase?', 'Kyllä. Valitse lomakkeella ”Yksittäinen tavara” ja anna noutoosoite, niin tuomme sen ovellesi.', 'Yes. Choose “Single item” in the form, give the pickup address and we bring it to your door.'],
];
const PHOTOS = [
  { f: 'work-van', fi: 'Pakettiauto ja muuttomies', en: 'Van and mover on the way' },
  { f: 'work-blankets', fi: 'Muuttopeitteet, hihnat ja kärryt', en: 'Moving blankets, straps and hand truck' },
  { f: 'work-arrival', fi: 'Sovittuun aikaan ovellasi', en: 'At your door at the agreed time' },
];

const LOC = ['Tampere', 'Helsinki', 'Espoo', 'Vantaa'];

async function submit(body: Record<string, unknown>) {
  if (!supabase) throw new Error('not configured');
  const { data, error } = await supabase.functions.invoke('submit-quote', { body });
  if (error || data?.success !== true) throw new Error('not saved');
  trackContactConversion();
  if (typeof data.checkout_url === 'string' && data.checkout_url.startsWith('https://buy.stripe.com/')) goToCheckout(data.checkout_url);
}

export default function HomePage() {
  const { lang } = useLanguage();
  const fi = lang === 'fi';
  const t = (a: string, b: string) => (fi ? a : b);
  const i = fi ? 0 : 1;
  const [preset, setPreset] = useState<Preset>({ n: 0 });
  const video = useRef<HTMLVideoElement>(null);
  const [clip, setClip] = useState('');
  useEffect(() => {
    let on = true;
    const now = new Date();
    snowExpected(now).then((snow) => { if (on) setClip(pickClip(now, snow)); });
    return () => { on = false; };
  }, []);
  // Phones only autoplay a video that is already muted when it starts.
  useEffect(() => {
    const v = video.current;
    if (!v || !clip || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true;
    v.load();
    v.play().catch(() => { /* the still picture stays */ });
  }, [clip]);
  const start = (pack?: string) => {
    setPreset((p) => ({ pack, n: p.n + 1 }));
    document.getElementById('varaus')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const loc = [...LOC, t('koko Suomi', 'all of Finland')];
  const wa = getWhatsAppLink(lang as L);

  return (
    <div className="mx" id="home">
      <IntroSplash />
      <section className="mx-hero sb-hero">
        {clip && <picture className="sb-bg"><source media="(max-width: 860px)" srcSet={`/hero/${clip}-m.webp`} /><img src={`/hero/${clip}.webp`} alt="" /></picture>}
        <video ref={video} className="movex-hero-video sb-bg" muted loop playsInline preload="none" aria-hidden="true">
          {clip && <><source src={`/hero/${clip}-m.mp4`} type="video/mp4" media="(max-width: 860px)" /><source src={`/hero/${clip}.mp4`} type="video/mp4" /></>}
        </video>
        <div className="mx-wrap">
          <div className="sb-intro">
            <h1>{t('Muutot ja kuljetukset', 'Moving & transport')} <span className="mx-h1loc">{loc.map((x, n) => <Fragment key={x}><span>{x}{n < loc.length - 1 ? ' ·' : ''}</span>{n < loc.length - 1 ? ' ' : ''}</Fragment>)}</span></h1>
            <p className="sb-from">{t('Alkaen', 'From')} <strong>50 €/h</strong> {t('sis. alv', 'incl. VAT')}</p>
            <p className="sb-from-note">{t('Pakettiauto + kuljettaja', 'Van + driver')}</p>
            <ul className="mx-ben"><li>{t('Selkeät hinnat, ei yllätyksiä', 'Clear prices, no surprises')}</li><li>{t('Palvelemme joka päivä, myös viikonloppuisin', 'Open every day, weekends too')}</li><li>{t('Huonekalut suojataan muuttopeitteillä', 'Furniture wrapped in moving blankets')}</li></ul>
            <a className="sb-google" href={REVIEWS_URL} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">★★★★★</span>{t('20 viiden tähden arvostelua Googlessa', '20 five-star reviews on Google')}</a>
          </div>
          <div id="contact" className="sb-anchor"><SmartBooking lang={lang as L} preset={preset} onSubmit={submit} /></div>
        </div>
      </section>

      <section className="mx-band" id="pricing"><div className="mx-wrap" id="services">
        <h2>{t('Muuttopalvelun hinnat', 'Moving prices')}</h2>
        <h3 className="sb-ph">{t('Tuntihinta saman kaupungin sisällä', 'Hourly rate within the same city')}</h3>
        <p className="mx-lead">{t('Myös kaupungin lähialueilla. Hinta sisältää alv:n, auton ja polttoaineen. Vähintään 1 tunti, sen jälkeen laskutus 30 minuutin jaksoissa.', 'Nearby areas included. The price covers VAT, the van and fuel. Minimum 1 hour, then billed in 30-minute steps.')}</p>
        <div className="mx-prices">
          {PACKS.map((p) => (
            <button type="button" key={p.value} className={`mx-pc${p.pop ? ' pop' : ''}`} onClick={() => start(p.value)}>
              {p.pop && <span className="sb-tag">{t('Suosittelemme', 'Recommended')}</span>}
              <h3>{p.n[i]}</h3>
              <div className="p">{p.price} € <small>/ h</small></div>
              {p.u[i] && <div className="u">{p.u[i]}</div>}
              <span className="go">{t('Varaa tämä', 'Book this')}</span>
            </button>
          ))}
        </div>
        <div className="sb-long">
          <div><h3>{t('Haluatko mieluummin kiinteän hinnan?', 'Prefer a fixed price?')}</h3>
            <p>{t('Kerro osoitteet, kerrokset, hissi ja tavarat, niin lähetämme yhden hinnan koko muutolle. Pyyntö on maksuton eikä sido sinua.', 'Tell us the addresses, floors, lift and items, and we send you one price for the whole move. The quote is free and without obligation.')}</p>
            <ul><li><b>{t('Saman kaupungin tai lähialueen sisällä:', 'Within the same city or nearby area:')}</b> {t('valitse tuntihinta tai pyydä kiinteän hinnan tarjous.', 'choose the hourly rate or ask for a fixed-price quote.')}</li><li><b>{t('Pidemmät muutot kaupungista toiseen:', 'Longer moves from one city to another:')}</b> {t('aina kiinteän hinnan tarjous, ei tuntihintaa.', 'always a fixed-price quote, no hourly rate.')}</li></ul></div>
          <button type="button" className="mx-btn" onClick={() => start(FIXED)}>{t('Pyydä kiinteä tarjous', 'Get a fixed-price quote')}</button>
        </div>
      </div></section>

      <section className="mx-band sb-white" id="service-list">
        <div className="mx-wrap">
          <h2>{t('Palvelut', 'Our services')}</h2>
          <div className="sb-service-grid">
            {[
              [t('Kotimuutot', 'Home moves'), t('Yksiöistä omakotitaloihin.', 'From studios to houses.')],
              [t('Pienet muutot', 'Small moves'), t('Opiskelijamuutot ja pienet tavaramäärät.', 'Student moves and small loads.')],
              [t('Huonekalujen kuljetus', 'Furniture transport'), t('IKEA-, Tori.fi- ja myymälänoudot.', 'IKEA, Tori.fi and store pickups.')],
              [t('Kaukomuutot', 'Long-distance moves'), t('Kiinteä hinta koko reitille.', 'One fixed price for the whole route.')],
            ].map(([name, desc]) => (
              <div className="sb-service" key={name}><h3>{name}</h3><p>{desc}</p></div>
            ))}
          </div>
          <p className="sb-extra"><b>{t('Pyydä myös:', 'Also on request:')}</b> {t('muuttolaatikot, pakkaus, huonekalujen kokoaminen ja muuttosiivous.', 'moving boxes, packing, furniture assembly and move-out cleaning.')} <a href={servicesPath(lang as L)}>{t('Kaikki palvelut ja alueet', 'All services and areas')}</a></p>
        </div>
      </section>

      <section className="mx-band sb-white" id="how-it-works"><div className="mx-wrap" id="why-movex">
        <h2>{t('Näin toimii', 'How it works')}</h2>
        <div className="sb-flow" tabIndex={0} role="group" aria-label={t('Muuton vaiheet', 'Steps of the move')}>
          {[
            [PHOTOS[1], t('Kerro muutostasi', 'Tell us about the move'), t('Reitti, päivä ja tavarat lomakkeella. Vie pari minuuttia.', 'Route, date and items in the form. Takes a couple of minutes.')],
            [PHOTOS[2], t('Saat vahvistuksen', 'You get a confirmation'), t('Vahvistamme ajan ja hinnan ennen muuttopäivää.', 'We confirm the time and price before the moving day.')],
            [PHOTOS[0], t('Hoidamme muuton', 'We do the move'), t('Tavarat suojataan muuttopeitteillä ja kiinnitetään huolellisesti.', 'Your things are wrapped in moving blankets and secured carefully.')],
          ].map(([ph, h, p], n) => { const x = ph as (typeof PHOTOS)[number]; return (
            <article key={h as string}>
              <img src={`/images/${x.f}-800w.webp`} srcSet={`/images/${x.f}-480w.webp 480w, /images/${x.f}-800w.webp 800w`} sizes="(min-width: 760px) 370px, 92vw" alt={fi ? x.fi : x.en} width={800} height={600} loading="lazy" decoding="async" />
              <h3>{n + 1}. {h as string}</h3><p>{p as string}</p>
            </article>); })}
        </div>
      </div></section>

      <section className="mx-band sb-navy" id="reviews"><div className="mx-wrap">
        <div className="sb-revh"><div><div className="mx-stars" aria-hidden="true">★★★★★</div><h2>{t('20 viiden tähden arvostelua Googlessa', '20 five-star reviews on Google')}</h2></div>
          <a className="mx-btn" href={REVIEWS_URL} target="_blank" rel="noopener noreferrer">{t('Lue kaikki arvostelut', 'Read all reviews')}</a></div>
        <div className="sb-revs">{REVIEWS.map(([q, who]) => <blockquote key={who}>“{q}”<cite>{who}</cite></blockquote>)}</div>
        <p className="sb-revn">{t('Arvostelut ovat Googlesta. Emme itse tarkista niiden aitoutta.', 'Reviews are from Google. We do not check their authenticity ourselves.')}</p>
      </div></section>

      <section className="mx-band" id="faq"><div className="mx-wrap sb-faq">
        <div><h2>{t('Usein kysytyt kysymykset', 'Frequently asked questions')}</h2>
          <p className="mx-lead">{t('Etkö löytänyt vastausta? Kysy suoraan.', 'Did not find the answer? Ask us directly.')}</p>
          <div className="mx-row"><a className="mx-btn mx-wa" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a><a className="mx-btn mx-gray" href={COMPANY.phoneHref}>{COMPANY.phone}</a></div></div>
        <div>
          {FAQ.map((q) => <details key={q[1]}><summary>{q[i]}</summary><p>{q[i + 2]}</p></details>)}
        </div>
      </div></section>

    </div>
  );
}
