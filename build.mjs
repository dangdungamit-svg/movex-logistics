// Builds the MoveX Clean site into dist/. No dependencies: `node build.mjs`.
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { X, BANDS, FIXED, EXTRA, BRING, VAT, RATE, MINH, MAXH } from './extra.mjs';
const PREVIEW = !!process.env.PREVIEW;

const ORIGIN = 'https://clean.movexlogistics.fi';
const TEL = '+358413286939', TELTXT = '+358 41 328 6939', MAIL = 'clean@movexlogistics.fi', YT = '3615629-3';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ver = (f) => createHash('md5').update(readFileSync(`src/assets/${f}`)).digest('hex').slice(0, 8);
const v = { css: ver('style.css'), js: ver('form.js') };

const L = {
  fi: {
    home: '/', privacy: '/tietosuoja/', other: 'English', otherShort: 'In English',
    nav: [['palvelut', 'Palvelut'], ['nain', 'Näin toimii'], ['ukk', 'Usein kysyttyä'], ['yhteys', 'Yhteystiedot']],
    sw: ['Siivous', 'Muutto ja kuljetus'], wa: 'Hei! Haluaisin tilata siivouksen.', ask: 'Pyydä tarjous', call: 'Soita', skip: 'Siirry sisältöön',
    title: 'MoveX Clean – kotisiivous ja muuttosiivous Tampere, Helsinki, Espoo, Vantaa',
    desc: 'Kotisiivous, muuttosiivous, tehosiivous ja toimistosiivous Tampereella, Helsingissä, Espoossa ja Vantaalla. Kerro kohteesta ja pyydä tarjous.',
    h1: 'Puhdas koti. Enemmän elämää.',
    lead: 'Me siivoamme, sinä saat vapaapäivän takaisin. Tampereella, Helsingissä, Espoossa ja Vantaalla.',
    see: 'Katso palvelut', pts: ['Hinta selvillä ennen siivousta', 'Ei määräaikaista sopimusta', 'Et ole tyytyväinen? Siivoamme uudelleen maksutta'],
    from: 'Kotisiivous alkaen <b>35 €/h</b>',
    bandH: 'Muutto ja loppusiivous samalla kertaa', bandP: 'MoveX kuljettaa tavarat uuteen kotiin ja siivoaa vanhan asunnon. Yhdellä pyynnöllä saat tarjouksen molemmista.', bandB: 'Katso muuttosiivous',
    alt: 'Ruokapöydän pyyhintä valoisassa kodissa',
    svcH: 'Palvelut ja hinnat', svcP: 'Hinnat sisältävät arvonlisäveron. Vähimmäisveloitus on 2 tuntia.', more: 'Lue lisää',
    stepsH: 'Näin se toimii',
    steps: [['Kerro kohteesta', 'Palvelu, kaupunki ja koko riittävät alkuun.'], ['Saat tarjouksen', 'Näet hinnan ja sovitut tehtävät ennen kuin päätät.'], ['Sovitaan aika', 'Varaus on voimassa vasta, kun olemme vahvistaneet ajan yhdessä.']],
    faqH: 'Usein kysyttyä',
    faq: [
      ['Mitä siivous maksaa?', 'Säännöllinen kotisiivous maksaa 35 €/h. Kertasiivous, muuttosiivous ja tehosiivous maksavat 40 €/h. Hinta on yhden siivoojan tuntihinta. Vähimmäisveloitus on 2 tuntia. Toimistoille teemme tarjouksen.'],
      ['Kuka tuo siivousvälineet?', 'Sovimme välineistä ja puhdistusaineista ennen siivousta. Kerro, jos kotona on allergioita.'],
      ['Mitä jos en ole tyytyväinen siivoukseen?', 'Kerro siitä meille mieluiten 24 tunnin kuluessa. Siivoamme kohdan uudelleen maksutta.'],
      ['Voinko siirtää tai perua ajan?', 'Ilmoita muutoksesta mahdollisimman pian. Peruutusehdot kerromme ennen kuin vahvistat varauksen.'],
    ],
        foot: 'Siivouspalvelut kotiin ja työpaikalle.', footBy: `MoveX Clean on MoveX Logisticsin siivouspalvelu. Y-tunnus ${YT}, Tampere.`, fS: 'Palvelut', fC: 'Yhteys', priv: 'Tietosuoja',
    inc: 'Siivoukseen kuuluu yleensä', incNote: 'Tämä on esimerkki. Sovimme tarkat tehtävät, välineet ja lisätyöt tarjouksessa.', others: 'Muut palvelut',
    f: { h: 'Pyydä tarjous', service: 'Mitä siivotaan?', city: 'Kaupunki', size: 'Koko', freq: 'Kuinka usein?', pick: 'Valitse', otherCity: 'Muu paikkakunta',
      freqs: [['once', 'Kerran'], ['weekly', 'Joka viikko'], ['biweekly', 'Joka toinen viikko'], ['monthly', 'Joka neljäs viikko']],
      move: 'Tarvitsen myös muuttopalvelun', next: 'Jatka', back: 'Takaisin', name: 'Nimi', phone: 'Puhelin', email: 'Sähköposti',
      more: 'Lisää tietoja (ei pakollinen)', addr: 'Osoite tai postinumero', date: 'Toivottu päivä', msg: 'Viesti', ph: 'Esim. uuni, ikkunat, lemmikit',
      send: 'Lähetä tarjouspyyntö', small: 'Pyyntö ei ole vielä varaus. Käytämme tietojasi vain tarjouksen tekemiseen.', privl: 'Tietosuoja',
      doneH: 'Kiitos, pyyntö on perillä!', doneP: 'Otamme sinuun yhteyttä ja lähetämme tarjouksen. Aika on varattu vasta, kun olemme vahvistaneet sen.',
      fail: 'Pyynnön lähetys ei onnistunut. Yritä uudelleen tai soita' },
    pl: { home: 'Säännöllinen 35 €/h, kertasiivous 40 €/h. Sis. alv, vähintään 2 tuntia.', moveout: '40 €/h. Sis. alv, vähintään 2 tuntia.', deep: '40 €/h. Sis. alv, vähintään 2 tuntia.', office: 'Hinta tarjouksen mukaan.' },
    js: { p35: 'Hinta 35 €/h', p40: 'Hinta 40 €/h', pq: 'Teemme sinulle tarjouksen', eService: 'Valitse palvelu.', eCity: 'Valitse kaupunki.', eSize: 'Valitse koko.', eName: 'Kirjoita nimesi.', ePhone: 'Tarkista puhelinnumero.', eEmail: 'Tarkista sähköpostiosoite.', sending: 'Lähetetään…', send: 'Lähetä tarjouspyyntö' },
    svc: [
      { k: 'home', pr: 'alk. 35 €/h', cc: 'Pölyt, lattiat, keittiö ja kylpyhuone.', s: 'kotisiivous', n: 'Kotisiivous', c: 'Säännöllinen tai kertaluontoinen siivous, jotta arki pysyy raikkaana.', h: 'Kotisiivous, joka helpottaa arkea',
        t: 'Kotisiivous Tampere, Helsinki, Espoo ja Vantaa | MoveX Clean', d: 'Kotisiivous kerran tai säännöllisesti Tampereella, Helsingissä, Espoossa ja Vantaalla. Pyydä tarjous.',
        p: 'Imurointi, pyyhkiminen ja kylpyhuoneen pesu vievät helposti koko vapaapäivän. Me hoidamme ne puolestasi kerran, joka viikko tai harvemmin. Sinä päätät, mihin huoneisiin ja tehtäviin keskitytään.',
        i: ['Pölyjen pyyhintä', 'Lattioiden imurointi ja pyyhintä', 'Keittiön tasojen pyyhintä', 'WC:n ja kylpyhuoneen siivous', 'Peilien puhdistus', 'Roskien tyhjennys'] },
      { k: 'moveout', pr: '40 €/h', cc: 'Tyhjä koti siistiksi, kaapit mukaan lukien.', s: 'muuttosiivous', n: 'Muuttosiivous', c: 'Vanha koti siistiksi ennen avainten luovutusta.', h: 'Muuttosiivous ennen avainten luovutusta',
        t: 'Muuttosiivous Tampere, Helsinki, Espoo ja Vantaa | MoveX Clean', d: 'Muuttosiivous Tampereella, Helsingissä, Espoossa ja Vantaalla. Pyydä muutto ja loppusiivous samalla kertaa MoveXilta.',
        p: 'Kun asunto on tyhjä, siivotaan myös kaapit, listat ja paikat, joihin ei arjessa pääse. Tarkista vuokranantajalta, mitä loppusiivoukselta vaaditaan, ja kerro se tarjouspyynnössä. Jos muutto on vielä järjestämättä, MoveX hoitaa senkin.',
        i: ['Lattiat ja listat', 'Keittiön pinnat', 'Kaapit sisältä ja ulkoa', 'Kylpyhuone ja WC', 'Ovet ja kahvat', 'Lopputarkistus'] },
      { k: 'deep', pr: '40 €/h', cc: 'Rasva, kalkki, listat ja kulmat.', s: 'tehosiivous', n: 'Tehosiivous', c: 'Perusteellinen siivous, kun tavallinen viikkosiivous ei riitä.', h: 'Tehosiivous, kun arkisiivous ei riitä',
        t: 'Tehosiivous Tampere, Helsinki, Espoo ja Vantaa | MoveX Clean', d: 'Perusteellinen tehosiivous kotiin Tampereella, Helsingissä, Espoossa ja Vantaalla. Kerro tarpeesi ja pyydä tarjous.',
        p: 'Sopii ennen juhlia, remontin jälkeen tai kun koti kaipaa uutta alkua. Käymme läpi myös kohdat, jotka jäävät viikkosiivouksessa väliin. Kerro, mikä kohta vaatii eniten työtä, niin varaamme siihen riittävästi aikaa.',
        i: ['Lattiat, listat ja kulmat', 'Keittiön pinnat ja rasvatahrat', 'Kalkin poisto kylpyhuoneesta', 'Ovet, kahvat ja katkaisijat', 'Pölyt korkeilta pinnoilta', 'Kodinkoneiden ulkopinnat'] },
      { k: 'office', pr: 'Tarjous', cc: 'Työpisteet, keittiö ja WC-tilat.', s: 'toimistosiivous', n: 'Toimistosiivous', c: 'Siistit työtilat sovitussa rytmissä.', h: 'Toimistosiivous yrityksesi rytmissä',
        t: 'Toimistosiivous Tampere, Helsinki, Espoo ja Vantaa | MoveX Clean', d: 'Toimistosiivous yrityksille Tampereella, Helsingissä, Espoossa ja Vantaalla. Sovittu rytmi ja selkeä tarjous.',
        p: 'Toimistot, myymälät ja muut pienet työtilat. Sovimme käyntipäivät, kellonajat ja tehtävät niin, että siivous ei häiritse työtä. Jos sinulla on useampi tila, voit kertoa ne samassa pyynnössä.',
        i: ['Työpisteiden pinnat sovitusti', 'Lattioiden imurointi ja pyyhintä', 'Keittiö ja taukotila', 'WC-tilat', 'Roskien tyhjennys', 'Ovet, kahvat ja lasipinnat'] },
    ],
    pt: 'Tietosuoja | MoveX Clean', pd: 'Miten MoveX Clean käsittelee tarjouspyynnön tietoja.',
    pb: `<h1>Tietosuoja</h1><p>Tässä kerrotaan, miten käsittelemme tietojasi, kun pyydät tarjousta tai tilaat siivouksen.</p>
<h2>Rekisterinpitäjä</h2><p>MoveX Logistics (MoveX Clean), Y-tunnus ${YT}, Tampere. <a href="mailto:${MAIL}">${MAIL}</a>, <a href="tel:${TEL}">${TELTXT}</a>.</p>
<h2>Mitä tietoja keräämme</h2><ul><li>nimi, puhelinnumero ja sähköposti</li><li>kaupunki, osoite tai postinumero, kohteen koko ja valittu palvelu</li><li>toivottu päivä ja viesti, jonka kirjoitat</li></ul><p>Älä kirjoita lomakkeeseen henkilötunnusta, ovikoodeja tai muuta arkaluonteista tietoa.</p>
<h2>Miksi käsittelemme tietoja</h2><p>Vastaamme pyyntöösi, teemme tarjouksen ja hoidamme siivouksen. Peruste on sopimus tai sopimusta edeltävät toimet pyynnöstäsi. Laskutus ja kirjanpito perustuvat lakiin. Emme tee automaattisia päätöksiä emmekä profiloi.</p>
<h2>Kuka käsittelee tietoja</h2><ul><li>Supabase tallentaa pyynnön, Cloudflare ylläpitää sivustoa, Resend välittää ilmoituksen ja Google toimii sähköpostina ja kalenterina.</li><li>WhatsApp, jos otat yhteyttä sen kautta.</li><li>Työn tekevä yhteistyökumppani saa vain työhön tarvittavat tiedot.</li><li>Viranomaiset, jos laki sitä vaatii.</li></ul><p>Tietoja voidaan käsitellä EU:n ja ETA-alueen ulkopuolella. Silloin siirto perustuu EU:n päätökseen riittävästä tietosuojasta tai vakiosopimuslausekkeisiin.</p>
<h2>Kuinka kauan säilytämme</h2><p>Pyynnöt, jotka eivät johda työhön, säilytetään enintään 12 kuukautta. Laskut ja kirjanpitoaineisto säilytetään kuusi vuotta tilikauden päättymisestä.</p>
<h2>Evästeet</h2><p>Sivusto ei käytä seurantaevästeitä eikä mainosseurantaa.</p>
<h2>Oikeutesi</h2><p>Voit pyytää tietojasi nähtäväksi, korjattavaksi, poistettavaksi tai siirrettäväksi sekä vastustaa tai rajoittaa käsittelyä. Lähetä pyyntö osoitteeseen ${MAIL}. Vastaamme kuukauden sisällä. Voit myös tehdä valituksen <a href="https://tietosuoja.fi">tietosuojavaltuutetulle</a>.</p><p>Päivitetty 27.12.2026.</p>`,
    nf: ['Sivua ei löytynyt', 'Osoite on voinut muuttua.', 'Etusivulle'],
  },
  en: {
    home: '/en/', privacy: '/en/privacy/', other: 'Suomi', otherShort: 'Suomeksi',
    nav: [['palvelut', 'Services'], ['nain', 'How it works'], ['ukk', 'Questions'], ['yhteys', 'Contact']],
    sw: ['Cleaning', 'Moving and transport'], wa: 'Hi! I would like to book cleaning.', ask: 'Request a quote', call: 'Call', skip: 'Skip to content',
    title: 'MoveX Clean – home and move-out cleaning in Tampere and the Helsinki area',
    desc: 'Home, move-out, deep and office cleaning in Tampere, Helsinki, Espoo and Vantaa. Tell us about your place and request a quote.',
    h1: 'A cleaner home. More life.',
    lead: 'We clean, and you get your day off back. In Tampere, Helsinki, Espoo and Vantaa.',
    see: 'See services', pts: ['You know the price first', 'No fixed-term contract', 'Not happy? We clean it again for free'],
    from: 'Home cleaning from <b>€35/h</b>',
    bandH: 'Your move and final cleaning together', bandP: 'MoveX takes your things to the new home and cleans the old one. One request gets you a quote for both.', bandB: 'See move-out cleaning',
    alt: 'Wiping a dining table in a bright home',
    svcH: 'Services and prices', svcP: 'Prices include VAT. The minimum charge is 2 hours.', more: 'Read more',
    stepsH: 'How it works',
    steps: [['Tell us about the place', 'The service, city and size are enough to start.'], ['Get your quote', 'You see the price and the agreed tasks before you decide.'], ['Agree on a time', 'The booking is valid only after we have confirmed the time together.']],
    faqH: 'Common questions',
    faq: [
      ['How much does cleaning cost?', 'Regular home cleaning is €35/h. One-off, move-out and deep cleaning are €40/h. The price is per cleaner per hour. The minimum charge is 2 hours. Offices get a quote.'],
      ['Who brings the equipment?', 'We agree on equipment and cleaning products before the visit. Tell us if anyone at home has allergies.'],
      ['What if I am not happy with the cleaning?', 'Tell us, preferably within 24 hours. We clean that part again for free.'],
      ['Can I move or cancel my time?', 'Let us know as early as you can. We tell you the cancellation terms before you confirm the booking.'],
    ],
        foot: 'Cleaning for homes and workplaces.', footBy: `MoveX Clean is the cleaning service of MoveX Logistics. Business ID ${YT}, Tampere.`, fS: 'Services', fC: 'Contact', priv: 'Privacy',
    inc: 'Usually included', incNote: 'This is an example. We agree on the exact tasks, equipment and extras in the quote.', others: 'Other services',
    f: { h: 'Request a quote', service: 'What needs cleaning?', city: 'City', size: 'Size', freq: 'How often?', pick: 'Choose', otherCity: 'Another town',
      freqs: [['once', 'Once'], ['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['monthly', 'Every 4 weeks']],
      move: 'I also need a moving service', next: 'Continue', back: 'Back', name: 'Name', phone: 'Phone', email: 'Email',
      more: 'Add details (optional)', addr: 'Address or postcode', date: 'Preferred date', msg: 'Message', ph: 'E.g. oven, windows, pets',
      send: 'Send request', small: 'This is not a booking yet. We use your details only to prepare the quote.', privl: 'Privacy',
      doneH: 'Thank you, we got your request!', doneP: 'We will contact you with a quote. The time is booked only after we have confirmed it.',
      fail: 'The request could not be sent. Please try again or call' },
    pl: { home: 'Regular €35/h, one-off €40/h. VAT included, minimum 2 hours.', moveout: '€40/h. VAT included, minimum 2 hours.', deep: '€40/h. VAT included, minimum 2 hours.', office: 'Price by quote.' },
    js: { p35: 'Price €35/h', p40: 'Price €40/h', pq: 'We will send you a quote', eService: 'Choose a service.', eCity: 'Choose a city.', eSize: 'Choose a size.', eName: 'Enter your name.', ePhone: 'Check the phone number.', eEmail: 'Check the email address.', sending: 'Sending…', send: 'Send request' },
    svc: [
      { k: 'home', pr: 'from €35/h', cc: 'Dusting, floors, kitchen and bathroom.', s: 'en/home-cleaning', n: 'Home cleaning', c: 'Regular or one-off cleaning that keeps everyday life fresh.', h: 'Home cleaning that frees up your day',
        t: 'Home cleaning in Tampere, Helsinki, Espoo and Vantaa | MoveX Clean', d: 'One-off or regular home cleaning in Tampere, Helsinki, Espoo and Vantaa. Request a quote.',
        p: 'Vacuuming, wiping and washing the bathroom can easily take a whole day off. We do it for you once, every week or less often. You decide which rooms and tasks matter most.',
        i: ['Dusting', 'Vacuuming and mopping floors', 'Wiping kitchen surfaces', 'Cleaning the toilet and bathroom', 'Cleaning mirrors', 'Emptying bins'] },
      { k: 'moveout', pr: '€40/h', cc: 'Your empty home clean, cupboards included.', s: 'en/move-out-cleaning', n: 'Move-out cleaning', c: 'Your old home clean before you hand over the keys.', h: 'Move-out cleaning before you hand over the keys',
        t: 'Move-out cleaning in Tampere, Helsinki, Espoo and Vantaa | MoveX Clean', d: 'Move-out cleaning in Tampere, Helsinki, Espoo and Vantaa. Request your move and final cleaning together from MoveX.',
        p: 'When the home is empty, we also clean the cupboards, skirting boards and places you cannot reach day to day. Ask your landlord what the final cleaning must cover and tell us in the request. If you still need movers, MoveX can handle that too.',
        i: ['Floors and skirting boards', 'Kitchen surfaces', 'Cupboards inside and out', 'Bathroom and toilet', 'Doors and handles', 'Final check'] },
      { k: 'deep', pr: '€40/h', cc: 'Grease, limescale, skirting boards and corners.', s: 'en/deep-cleaning', n: 'Deep cleaning', c: 'A thorough clean when the weekly routine is not enough.', h: 'Deep cleaning when the routine is not enough',
        t: 'Deep cleaning in Tampere, Helsinki, Espoo and Vantaa | MoveX Clean', d: 'Thorough deep cleaning for homes in Tampere, Helsinki, Espoo and Vantaa. Tell us what you need and request a quote.',
        p: 'Good before a celebration, after a renovation or when your home needs a fresh start. We also go through the spots that weekly cleaning misses. Tell us which area needs the most work so we can set aside enough time.',
        i: ['Floors, skirting boards and corners', 'Kitchen surfaces and grease', 'Limescale in the bathroom', 'Doors, handles and switches', 'Dust on high surfaces', 'Outside of appliances'] },
      { k: 'office', pr: 'By quote', cc: 'Desks, kitchen and toilets.', s: 'en/office-cleaning', n: 'Office cleaning', c: 'Tidy workspaces on an agreed schedule.', h: 'Office cleaning on your schedule',
        t: 'Office cleaning in Tampere, Helsinki, Espoo and Vantaa | MoveX Clean', d: 'Office cleaning for businesses in Tampere, Helsinki, Espoo and Vantaa. An agreed schedule and a clear quote.',
        p: 'For offices, shops and other small workspaces. We agree on the days, times and tasks so that cleaning does not disturb your work. If you have several premises, you can list them in one request.',
        i: ['Desk surfaces as agreed', 'Vacuuming and mopping floors', 'Kitchen and break room', 'Toilets', 'Emptying bins', 'Doors, handles and glass'] },
    ],
    pt: 'Privacy | MoveX Clean', pd: 'How MoveX Clean handles the details in your quote request.',
    pb: `<h1>Privacy</h1><p>This page explains how we handle your details when you request a quote or order cleaning.</p>
<h2>Controller</h2><p>MoveX Logistics (MoveX Clean), Business ID ${YT}, Tampere. <a href="mailto:${MAIL}">${MAIL}</a>, <a href="tel:${TEL}">${TELTXT}</a>.</p>
<h2>What we collect</h2><ul><li>name, phone number and email</li><li>city, address or postcode, size of the place and the chosen service</li><li>preferred date and the message you write</li></ul><p>Please do not enter a personal identity code, door codes or other sensitive information in the form.</p>
<h2>Why we use the details</h2><p>We answer your request, prepare a quote and carry out the cleaning. The legal basis is a contract, or steps taken at your request before a contract. Invoicing and bookkeeping are based on law. We make no automated decisions and do no profiling.</p>
<h2>Who handles the details</h2><ul><li>Supabase stores the request, Cloudflare hosts the site, Resend delivers the notification, and Google provides our email and calendar.</li><li>WhatsApp, if you contact us there.</li><li>A partner who carries out the work gets only the details needed for it.</li><li>Authorities, if the law requires it.</li></ul><p>Details may be processed outside the EU and EEA. The transfer is then based on an EU adequacy decision or standard contractual clauses.</p>
<h2>How long we keep them</h2><p>Requests that do not lead to work are kept for up to 12 months. Invoices and bookkeeping records are kept for six years from the end of the financial year.</p>
<h2>Cookies</h2><p>This site uses no tracking cookies or advertising trackers.</p>
<h2>Your rights</h2><p>You can ask to see, correct, delete or transfer your details, and object to or restrict their use. Write to ${MAIL}. We answer within a month. You can also complain to the <a href="https://tietosuoja.fi/en">Data Protection Ombudsman</a>.</p><p>Updated 27 December 2026.</p>`,
  },
};

for (const k of ['fi', 'en']) {
  const t = L[k], x = X[k]; t.x = x; t.title = x.title; t.desc = x.desc; t.from = x.from; t.svcP = x.svcP; t.pl = x.pl; t.svc.forEach((s) => { s.pr = x.pr[s.k]; s.t = `${x.st[s.k]} | MoveX Clean`; });
  t.faq = [[t.faq[0][0], x.faqCost], x.faqEst, [t.faq[1][0], x.faqSup], t.faq[2], [t.faq[3][0], x.faqCan], x.faqPay];
  t.pb = t.pb.replace(k === 'fi' ? 'toimii sähköpostina ja kalenterina.</li>' : 'provides our email and calendar.</li>', (m) => `${m}<li>${x.privPay}</li>`);
  t.js.eFrequency = k === 'fi' ? 'Valitse, kuinka usein.' : 'Choose how often.';
  t.pb = t.pb.replace(/(<h2>(?:Evästeet|Cookies)<\/h2><p>[^<]*)<\/p>/, `$1 <span>${x.privAdd}</span></p>`).replace('27.12.2026.', '27.12.2026.');
}
const MARK = '<svg class="mark" viewBox="0 0 38 38" aria-hidden="true"><path fill="#205b43" d="M9 2h1a7 7 0 0 1 7 7v8H9A7.500 7.500 0 0 1 9 2Z"/><path fill="#a6bb73" d="M29 2h-1a7 7 0 0 0-7 7v8h8a7.500 7.500 0 0 0 0-15Z"/><path fill="#8fae5d" d="M12 21h8a7.500 7.500 0 0 1 0 15h-1a7 7 0 0 1-7-7Z"/></svg>';
const WA = (t) => `https://wa.me/${TEL.slice(1)}?text=${encodeURIComponent(t.wa)}`;
const brand = (t) => `<a class="brand" href="${t.home}" aria-label="MoveX Clean">${MARK}<span>Move<b>X</b><small>CLEAN</small></span></a>`;
const sizes = BANDS;

function form(t, sel) {
  const f = { ...t.f, ...t.x.f }, x = t.x.f;
  const chips = (type, name, list, first) => list.map(([k, n], i) => `<label><input type="${type}" name="${name}" value="${k}"${first && !i ? ' checked' : ''}>${n}</label>`).join('');
  return `<section class="quote" id="tarjous"><div class="wrap"><form class="card" id="quote" novalidate${PREVIEW ? ' data-preview' : ''}>
<div class="fhead"><h2>${f.h}</h2><span id="count">1 / 2</span></div>
<div id="step1">
<fieldset><legend>${f.service}</legend><div class="chips">${chips('radio', 'service', t.svc.map((s) => [s.k, s.n])).replace(`value="${sel}"`, `value="${sel}" checked`)}</div><p class="e" id="e-service" role="alert"></p></fieldset>
<div class="grid two"><div><label class="l" for="city">${f.city}</label><select class="f" id="city" name="city"><option value="">${f.pick}</option>${['Tampere', 'Helsinki', 'Espoo', 'Vantaa'].map((c) => `<option>${c}</option>`).join('')}<option value="Other">${f.otherCity}</option></select><p class="e" id="e-city" role="alert"></p></div>
<div><label class="l" for="size">${f.size}</label><select class="f" id="size" name="size"><option value="">${f.pick}</option>${sizes.map((c) => `<option>${c}</option>`).join('')}</select><p class="e" id="e-size" role="alert"></p></div></div>
<fieldset id="freq" hidden><legend>${f.freq}</legend><div class="chips auto">${chips('radio', 'frequency', f.freqs)}</div><p class="e" id="e-frequency" role="alert"></p></fieldset>
<fieldset id="mode" hidden><legend>${x.modeH}</legend><div class="chips auto">${chips('radio', 'mode', x.modes, true)}</div>
<div class="hrs" id="hrs" hidden><span id="hl">${x.hoursQ}</span><div><button type="button" id="less" aria-label="${x.less}">−</button><output id="hv" aria-labelledby="hl" aria-live="polite"></output><button type="button" id="plus" aria-label="${x.plus}">+</button></div></div></fieldset>
<details class="opt" id="refine" hidden><summary>${x.refine}</summary><fieldset id="cond"><legend>${x.cond}</legend><div class="chips auto">${chips('radio', 'condition', x.conds, true)}</div></fieldset>
<fieldset id="exs"><legend>${x.ex}</legend><div class="chips auto multi">${chips('checkbox', 'extras', x.exs)}</div></fieldset>
<fieldset id="sup"><legend>${x.sup}</legend><div class="chips auto">${chips('radio', 'supplies', x.sups, true)}</div></fieldset></details>
<label class="check" id="move" hidden><input type="checkbox" name="needs_move"><span>${x.move}<small>${x.moveNote}</small></span></label>
<div class="est" id="price" aria-live="polite" data-ok="2"></div>
<div class="row"><button class="btn" type="button" id="next">${f.next}</button></div></div>
<div id="step2" hidden>
<div class="sum"><div><strong>${x.sumH}</strong><p id="sum"></p></div><button class="link" type="button" id="back">${x.edit}</button></div>
<div class="grid two"><div><label class="l" for="name">${f.name}</label><input class="f" id="name" name="name" autocomplete="name" maxlength="120"><p class="e" id="e-name" role="alert"></p></div>
<div><label class="l" for="phone">${f.phone}</label><input class="f" id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40"><p class="e" id="e-phone" role="alert"></p></div></div>
<div class="grid two" id="addrs" hidden><div><label class="l" for="from">${x.fromA}</label><input class="f" id="from" name="from" maxlength="200"></div><div><label class="l" for="to">${x.toA}</label><input class="f" id="to" name="to" maxlength="200"></div></div>
<details class="opt"><summary>${f.more}</summary><div class="grid"><div><label class="l" for="email">${f.email}</label><input class="f" id="email" name="email" type="email" autocomplete="email" maxlength="254"><p class="e" id="e-email" role="alert"></p></div>
<div id="addr1"><label class="l" for="address">${f.addr}</label><input class="f" id="address" name="address" autocomplete="street-address" maxlength="200"></div>
<div><label class="l" for="date">${f.date}</label><input class="f" id="date" name="date" type="date"></div></div>
<label class="l" for="message">${f.msg}</label><textarea class="f" id="message" name="message" maxlength="1200" placeholder="${f.ph}"></textarea></details>
<fieldset id="pay"><legend>${x.payH}</legend><div class="pays">${x.pays.map(([k, h, d], i) => `<label><input type="radio" name="pay" value="${k}"${i ? '' : ' checked'}><span><b>${h}</b><small>${d}</small></span></label>`).join('')}</div><p class="fine" id="sec" hidden>${x.secure}</p></fieldset>
<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="row"><button class="btn" type="submit" id="send">${f.send}</button><p>${f.small} <a href="${t.privacy}">${f.privl}</a> · <a href="${t.x.terms.path}">${t.x.terms.n}</a></p></div>
<p class="msg" id="fail" role="alert" tabindex="-1" hidden>${f.fail} <a href="tel:${TEL}">${TELTXT}</a>.</p></div>
<div class="done" id="done" tabindex="-1" role="status" hidden><h2>${f.doneH}</h2><ol>${t.x.doneNext.map((d) => `<li>${d}</li>`).join('')}</ol><p id="pv"></p></div>
</form><script type="application/json" id="t">${JSON.stringify({ ...t.js, ...t.x.js, table: FIXED, extra: EXTRA, bring: BRING, vat: VAT, rate: RATE, minh: MINH, maxh: MAXH })}</script></div></section>`;
}
const services = (t, skip) => `<div class="svc">${t.svc.filter((s) => s.k !== skip).map((s) => `<a href="/${s.s}/"><h3>${s.n}</h3><p>${s.c}</p><span>${t.more}</span></a>`).join('')}</div>`;
const cards = (t) => `<div class="cards">${t.svc.map((s) => `<article><a class="pic" href="/${s.s}/"><img src="/assets/s-${s.k}.webp" width="656" height="436" loading="lazy" alt=""><h3>${s.n}</h3></a><p class="pr">${s.pr}</p><p>${s.cc}</p><p class="mn">${t.x.min[s.k]}</p><a class="btn alt" href="#tarjous" data-s="${s.k}" aria-label="${t.ask}: ${s.n}">${t.ask}</a></article>`).join('')}</div>`;
const band = (t) => `<section class="s"><div class="wrap"><div class="band"><h2>${t.bandH}</h2><div><p>${t.bandP}</p><a class="btn light" href="/${t.svc[1].s}/">${t.bandB}</a></div></div></div></section>`;
const trust = (t) => `<section class="s"><div class="wrap"><div class="care"><div><h2>${t.x.trustH}</h2><p>${t.x.trustL}</p><p class="fine">${t.x.trustP}</p></div><ol>${t.x.trustSteps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></div></section>`;
const money = (t, n) => n === null ? t.x.ask : t === L.fi ? `${n} €` : `€${n}`;
const prices = (t, k) => { const cols = k === 'home' ? [FIXED.regular, FIXED.once] : [FIXED[k]];
  const rows = BANDS.map((b, i) => [b, ...cols.map((c) => c[i])]).reduce((a, r) => { const p = a.at(-1); if (p && k === 'office' && p[1] === r[1]) p[0] = `${p[0].split('–')[0]}–${r[0].split('–')[1]}`; else a.push(r); return a; }, []);
  return `<section class="s" id="hinnat" data-ok="2"><div class="wrap"><div class="ptab"><div><h2>${t.x.tblH}</h2><p>${t.x.tblN[k]}</p><a class="btn" href="#tarjous">${t.ask}</a></div><table><thead><tr>${(k === 'home' ? t.x.colH : t.x.col).map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([b, ...c]) => `<tr><th scope="row">${b}</th>${c.map((n) => `<td>${money(t, n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>`; };
const area = (t) => `<section class="s"><div class="wrap"><div class="zone"><h2>${t.x.areaH}</h2>${t.x.areas.map(([a, b], i) => `<div><h3>${a}</h3><p>${b}</p>${i ? '' : `<a href="${t.x.tre.path}">${t.x.tre.n}</a>`}</div>`).join("")}</div></div></section>`;
const list = (a, c) => `<ul class="${c}">${a.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const rooms = (t, k) => { const x = t.x, c = x.rooms[k]; return `<section class="s"><div class="wrap"><div class="intro"><h2>${x.incl}</h2></div><div class="rooms">${c.r.map(([h, i]) => `<div><h3>${h}</h3>${list(i, 'tk')}</div>`).join('')}</div>
<div class="rooms more"><div><h3>${x.extraH}</h3><p>${x.extraP}</p>${list(c.x, 'pl')}</div><div><h3>${x.notH}</h3>${list(c.n, 'no')}</div><div><h3>${x.prepH}</h3>${list(c.p, 'dot')}</div></div></div></section>`; };
const steps = (t) => `<section class="s" id="nain"><div class="wrap"><div class="intro"><h2>${t.stepsH}</h2></div><ol class="steps">${t.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>`;

const biz = (t) => ({ '@type': 'LocalBusiness', '@id': `${ORIGIN}/#business`, name: 'MoveX Clean', legalName: 'MoveX Logistics', taxID: YT, url: ORIGIN + '/', image: `${ORIGIN}/assets/og.jpg`, telephone: TEL, email: MAIL, description: t.desc,
  address: { '@type': 'PostalAddress', addressLocality: 'Tampere', addressCountry: 'FI' }, areaServed: ['Tampere', 'Helsinki', 'Espoo', 'Vantaa'].map((name) => ({ '@type': 'City', name })), sameAs: ['https://movexlogistics.fi/'] });

function page({ lang, path, alt, title, desc, body, ld, cls = '', js = true, index = true }) {
  const t = L[lang]; const [fi, en] = lang === 'fi' ? [path, alt] : [alt, path];
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${index ? `
<link rel="canonical" href="${ORIGIN}${path}"><link rel="alternate" hreflang="fi" href="${ORIGIN}${fi}"><link rel="alternate" hreflang="en" href="${ORIGIN}${en}"><link rel="alternate" hreflang="x-default" href="${ORIGIN}${fi}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="MoveX Clean"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${ORIGIN}${path}"><meta property="og:image" content="${ORIGIN}/assets/og.jpg"><meta property="og:locale" content="${lang === 'fi' ? 'fi_FI' : 'en_GB'}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#205b43"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/style.css?v=${v.css}">${ld ? `
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>` : ''}</head>
<body class="${cls}"><a class="skip" href="#main">${t.skip}</a>
<div class="switch"><nav class="wrap" aria-label="MoveX"><a href="${t.home}" aria-current="true">${t.sw[0]}</a><a href="https://movexlogistics.fi/${lang === 'en' ? 'en/' : ''}">${t.sw[1]}</a></nav></div>
<header class="top"><div class="wrap">${brand(t)}<details class="menu"><summary>${t.x.menu}</summary><div>${t.svc.map((s) => `<a href="/${s.s}/">${s.n}</a>`).join('')}${t.nav.slice(1).map(([h, n]) => `<a href="${t.home}#${h}">${n}</a>`).join('')}</div></details><nav aria-label="${t.fS}">${t.nav.map(([h, n]) => `<a href="${t.home}#${h}">${n}</a>`).join('')}</nav><a class="lang" href="${alt}" lang="${lang === 'fi' ? 'en' : 'fi'}">${t.other}</a><a class="btn" href="${js ? '' : t.home}#tarjous">${t.ask}</a></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><div class="about">${brand(t)}<p>${t.foot}</p></div><div><h3>${t.fS}</h3>${t.svc.map((s) => `<a href="/${s.s}/">${s.n}</a>`).join('')}</div><div><h3 id="yhteys">${t.fC}</h3><a href="tel:${TEL}">${TELTXT}</a><a href="${WA(t)}">WhatsApp</a><!--email_off--><a href="mailto:${MAIL}">${MAIL}</a><!--/email_off--></div><div class="legal"><span>${t.footBy}</span><a href="${t.x.terms.path}">${t.x.terms.n}</a><a href="${t.privacy}">${t.priv}</a></div></div></footer>
${js ? `<div class="bar"><a class="btn alt" href="tel:${TEL}">${t.call}</a><a class="btn alt" href="${WA(t)}">WhatsApp</a><a class="btn" href="#tarjous">${t.ask}</a></div><script type="module" src="/assets/form.js?v=${v.js}"></script>` : ''}</body></html>`;
}
const pic = (s) => `<img src="/assets/s-${s.k}.webp" width="656" height="436" alt="${s.n}" fetchpriority="high">`;
const img = (t) => `<img src="/assets/hero-1320.webp" srcset="/assets/hero-720.webp 720w, /assets/hero-1320.webp 1320w" sizes="(max-width:860px) 94vw, 600px" width="1320" height="882" alt="${t.alt}" fetchpriority="high">`;

rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
cpSync('src/assets', 'dist/assets', { recursive: true });
const urls = [];
const put = (path, html, pair) => { const d = 'dist' + path; mkdirSync(d, { recursive: true }); writeFileSync(d + 'index.html', PREVIEW ? html : html.replace(/ data-ok="\d"/g, '')); if (pair) urls.push([path, pair]); };

for (const lang of ['fi', 'en']) {
  const t = L[lang], o = L[lang === 'fi' ? 'en' : 'fi'];
  const faq = `<section class="s" id="ukk"><div class="wrap"><div class="intro"><h2>${t.faqH}</h2></div>${t.faq.map(([q, a, n]) => `<details${n ? ` data-ok="${n}"` : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
  put(t.home, page({ lang, path: t.home, alt: o.home, title: t.title, desc: t.desc,
    ld: [biz(t), { '@type': 'WebSite', name: 'MoveX Clean', url: ORIGIN + '/', inLanguage: lang }, { '@type': 'FAQPage', mainEntity: t.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }],
    body: `<section class="hero"><div class="wrap"><div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><p class="from">${t.from}</p><div class="cta"><a class="btn" href="#tarjous">${t.ask}</a><a class="btn alt" href="#palvelut">${t.see}</a></div><ul class="pts">${t.pts.map((x) => `<li>${x}</li>`).join('')}</ul></div>${img(t)}</div></section>${form(t)}
<section class="s" id="palvelut"><div class="wrap"><div class="intro"><h2>${t.svcH}</h2><p>${t.svcP}</p></div>${cards(t)}</div></section>${steps(t)}${band(t)}${trust(t)}${faq}${area(t)}` }), o.home);
  t.svc.forEach((s, i) => {
    const path = `/${s.s}/`, alt = `/${o.svc[i].s}/`;
    put(path, page({ lang, path, alt, title: s.t, desc: s.d, cls: 'sub',
      ld: [biz(t), { '@type': 'Service', name: s.n, serviceType: s.n, description: s.d, url: ORIGIN + path, provider: { '@id': `${ORIGIN}/#business` }, areaServed: ['Tampere', 'Helsinki', 'Espoo', 'Vantaa'], offers: BANDS.slice(0, -1).map((b, i) => ({ '@type': 'Offer', name: `${s.n} ${b}`, price: FIXED[s.k === 'home' ? 'regular' : s.k][i], priceCurrency: 'EUR', priceSpecification: { '@type': 'PriceSpecification', price: FIXED[s.k === 'home' ? 'regular' : s.k][i], priceCurrency: 'EUR', valueAddedTaxIncluded: s.k !== 'office' } })) }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'MoveX Clean', item: ORIGIN + t.home }, { '@type': 'ListItem', position: 2, name: s.n, item: ORIGIN + path }] }],
      body: `<section class="hero"><div class="wrap hero-in"><div><h1>${s.h}</h1><p class="lead">${s.p}</p><p class="from">${t.pl[s.k]}</p><div class="cta"><a class="btn" href="#tarjous">${t.ask}</a></div></div>${pic(s)}</div></section>
${prices(t, s.k)}${rooms(t, s.k)}${form(t, s.k)}
<section class="s"><div class="wrap"><div class="intro"><h2>${t.others}</h2></div>${services(t, s.k)}</div></section>` }), alt);
  });
  const c = t.x.tre, cols = [FIXED.regular, FIXED.once, FIXED.moveout];
  put(c.path, page({ lang, path: c.path, alt: o.x.tre.path, title: c.t, desc: c.d, cls: 'sub',
    ld: [biz(t), { '@type': 'Service', name: c.h, serviceType: t.svc.map((s) => s.n), description: c.d, url: ORIGIN + c.path, provider: { '@id': `${ORIGIN}/#business` }, areaServed: ['Tampere', 'Nokia', 'Pirkkala', 'Ylöjärvi', 'Lempäälä', 'Kangasala'].map((name) => ({ '@type': 'City', name })) }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'MoveX Clean', item: ORIGIN + t.home }, { '@type': 'ListItem', position: 2, name: c.h, item: ORIGIN + c.path }] }],
    body: `<section class="hero"><div class="wrap hero-in"><div><h1>${c.h}</h1><p class="lead">${c.p}</p><p class="from">${c.from}</p><div class="cta"><a class="btn" href="#tarjous">${t.ask}</a></div></div><img src="/assets/s-home.webp" width="656" height="436" alt="${c.alt}" fetchpriority="high"></div></section>${form(t)}
<section class="s"><div class="wrap"><div class="intro"><h2>${t.x.tblH}</h2><p>${c.tn}</p></div><div class="ptab wide"><table><thead><tr>${c.th.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${BANDS.map((b, i) => `<tr><th scope="row">${b}</th>${cols.map((k) => `<td>${money(t, k[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="s"><div class="wrap"><div class="intro"><h2>${t.fS}</h2></div>${services(t)}</div></section>
<section class="s"><div class="wrap"><div class="intro"><h2>${t.faqH}</h2></div>${c.q.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>` }), o.x.tre.path);
  put(t.x.terms.path, page({ lang, path: t.x.terms.path, alt: o.x.terms.path, title: t.x.terms.t, desc: t.x.terms.d, js: false, body: `<div class="wrap"><div class="prose">${t.x.terms.b}</div></div>` }), o.x.terms.path);
  put(t.privacy, page({ lang, path: t.privacy, alt: o.privacy, title: t.pt, desc: t.pd, js: false, body: `<div class="wrap"><div class="prose">${t.pb}</div></div>` }), o.privacy);
}
const n = L.fi.nf;
writeFileSync('dist/404.html', page({ lang: 'fi', path: '/404', alt: '/en/', title: n[0] + ' | MoveX Clean', desc: n[1], js: false, index: false, body: `<div class="wrap"><div class="prose"><h1>${n[0]}</h1><p style="margin-bottom:24px">${n[1]}</p><a class="btn" href="/">${n[2]}</a></div></div>` }));
writeFileSync('dist/favicon.svg', MARK.replace('<svg class="mark"', '<svg xmlns="http://www.w3.org/2000/svg"'));
const inow = readFileSync('indexnow-key.txt', 'utf8').trim(); // proves to Bing and others that the site is ours
writeFileSync(`dist/${inow}.txt`, inow);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p]) => `<url><loc>${ORIGIN}${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/_headers', `/*
  Strict-Transport-Security: max-age=15552000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://engxpijppqnlzlxxztjc.supabase.co https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'

/assets/*
  Cache-Control: public, max-age=604800

https://:project.pages.dev/*
  X-Robots-Tag: noindex
`);
console.log(urls.length, 'pages');
