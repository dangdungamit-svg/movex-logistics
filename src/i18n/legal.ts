import type { Lang } from './landing';

type Section = { heading: string; paragraphs?: string[]; list?: string[] };
export interface LegalPage {
  path: string;
  enPath: string;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  h1: Record<Lang, string>;
  sections: Record<Lang, Section[]>;
}

export const LEGAL_UPDATED = '31.12.2026';

export const PRIVACY: LegalPage = {
  path: '/tietosuoja',
  enPath: '/en/privacy',
  title: { fi: 'Tietosuojaseloste | MoveX Logistics', en: 'Privacy Notice | MoveX Logistics' },
  description: { fi: 'Näin MoveX Logistics käsittelee varauksen ja tarjouspyynnön yhteydessä annettuja henkilötietoja.', en: 'How MoveX Logistics handles the personal data you give when booking or asking for a quote.' },
  h1: { fi: 'Tietosuojaseloste', en: 'Privacy notice' },
  sections: {
    fi: [
      { heading: 'Rekisterinpitäjä', paragraphs: ['MoveX Logistics, Y-tunnus 3615629-3, Tampere. Tietosuoja-asioissa voit ottaa yhteyttä sähköpostilla info@movexlogistics.fi tai puhelimitse +358 41 328 6939.'] },
      { heading: 'Mitä tietoja keräämme', list: ['Nimi, puhelinnumero ja sähköpostiosoite', 'Nouto- ja toimitusosoite, kerros ja hissitiedot', 'Toivottu päivä ja aika, valittu palvelu sekä tiedot muutettavista tavaroista', 'Viestit, jotka lähetät meille', 'Maksun tila ja summa, jos maksat verkossa. Korttitietosi käsittelee Stripe, emmekä me näe niitä.'] },
      { heading: 'Miksi käsittelemme tietoja', list: ['Vastaamme pyyntöösi, teemme tarjouksen ja toteutamme muuton. Peruste on sopimus tai sitä edeltävät toimet pyynnöstäsi.', 'Hoidamme laskutuksen ja kirjanpidon. Peruste on lakisääteinen velvoite.'], paragraphs: ['Tietojen antaminen on vapaaehtoista, mutta ilman niitä emme voi antaa tarjousta tai toteuttaa muuttoa. Emme tee automaattisia päätöksiä tai profilointia.'] },
      { heading: 'Kenelle tietoja siirtyy', paragraphs: ['Emme myy tietojasi. Käytämme palveluntarjoajia, jotka käsittelevät tietoja puolestamme tai osana omaa palveluaan:'], list: ['Supabase (varausten tietokanta) ja Cloudflare (verkkosivujen ylläpito)', 'Resend ja Google (sähköposti ja kalenteri)', 'Stripe (verkkomaksut)', 'WhatsApp, jos otat meihin yhteyttä sen kautta', 'Yhteistyökumppani, joka toteuttaa muuttosi. Hän saa vain työn tekemiseen tarvittavat tiedot.', 'Viranomaiset, jos laki sitä edellyttää'] },
      { heading: 'Siirrot EU:n ulkopuolelle', paragraphs: ['Osa palveluntarjoajista voi käsitellä tietoja EU- ja ETA-alueen ulkopuolella. Silloin siirto perustuu Euroopan komission hyväksymään tietosuojan tasoon tai mallisopimuslausekkeisiin.'] },
      { heading: 'Kuinka kauan säilytämme tietoja', list: ['Pyynnöt, jotka eivät johda työhön: enintään 12 kuukautta', 'Toteutuneiden töiden laskut ja muut tositteet: kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi päättyi (kirjanpitolaki)'] },
      { heading: 'Evästeet ja selaimen muisti', paragraphs: ['Sivusto ei käytä mainos- tai seurantaevästeitä. Verkkomaksun yhteydessä selaimesi muistiin tallennetaan varauksen tunniste, jotta voimme näyttää maksun tilan. Sivujen fontit ladataan Googlen palvelimelta, jolloin Google saa IP-osoitteesi. Lomakkeen osoite-ehdotukset tulevat omalta palvelimeltamme. Osoitetiedot: Suomen ympäristökeskus (Syke), CC BY 4.0.'] },
      { heading: 'Oikeutesi', paragraphs: ['Voit pyytää nähtäväksi omat tietosi, korjata tai poistaa ne, rajoittaa tai vastustaa käsittelyä sekä pyytää tietosi siirrettävässä muodossa. Lähetä pyyntö sähköpostilla, niin vastaamme kuukauden kuluessa.', 'Jos katsot, että käsittelemme tietojasi väärin, voit tehdä valituksen tietosuojavaltuutetun toimistolle (tietosuoja.fi).'] },
    ],
    en: [
      { heading: 'Who is responsible', paragraphs: ['MoveX Logistics, Business ID 3615629-3, Tampere, Finland. For privacy questions, email info@movexlogistics.fi or call +358 41 328 6939.'] },
      { heading: 'What we collect', list: ['Name, phone number and email address', 'Pickup and delivery addresses, floor and lift details', 'Preferred date and time, the chosen service and details of the items to move', 'Messages you send us', 'Payment status and amount, if you pay online. Stripe handles your card details and we never see them.'] },
      { heading: 'Why we use it', list: ['To answer your request, give a quote and carry out the move. The basis is a contract, or steps you asked for before one.', 'For invoicing and bookkeeping. The basis is a legal obligation.'], paragraphs: ['Giving the data is voluntary, but without it we cannot give a quote or carry out the move. We make no automated decisions and do no profiling.'] },
      { heading: 'Who receives it', paragraphs: ['We do not sell your data. We use service providers that handle data for us or as part of their own service:'], list: ['Supabase (booking database) and Cloudflare (website hosting)', 'Resend and Google (email and calendar)', 'Stripe (online payments)', 'WhatsApp, if you contact us through it', 'The partner who carries out your move. They get only the details needed for the job.', 'Authorities, when the law requires it'] },
      { heading: 'Transfers outside the EU', paragraphs: ['Some providers may handle data outside the EU and EEA. The transfer is then based on a European Commission adequacy decision or on standard contractual clauses.'] },
      { heading: 'How long we keep it', list: ['Requests that do not lead to a job: 12 months at most', 'Invoices and other receipts for completed jobs: six years from the end of the year in which the financial year ended (Finnish Accounting Act)'] },
      { heading: 'Cookies and browser storage', paragraphs: ['This site uses no advertising or tracking cookies. When you pay online, a booking reference is saved in your browser so that we can show the payment status. Fonts are loaded from Google, which then receives your IP address. Address suggestions in the form come from our own server. Address data: Finnish Environment Institute (Syke), CC BY 4.0.'] },
      { heading: 'Your rights', paragraphs: ['You can ask to see, correct or delete your data, restrict or object to its use, and receive it in a portable format. Send the request by email and we reply within one month.', 'If you think we handle your data incorrectly, you can complain to the Office of the Data Protection Ombudsman in Finland (tietosuoja.fi).'] },
    ],
  },
};

export const TERMS: LegalPage = {
  path: '/palveluehdot',
  enPath: '/en/terms',
  title: { fi: 'Palveluehdot | MoveX Logistics', en: 'Terms of Service | MoveX Logistics' },
  description: { fi: 'MoveX Logisticsin varauksen, hinnan, maksun ja peruutuksen ehdot selkeästi.', en: 'Clear terms for booking, prices, payment and cancellation at MoveX Logistics.' },
  h1: { fi: 'Palveluehdot', en: 'Terms of service' },
  sections: {
    fi: [
      { heading: 'Varaus ja tarjouspyyntö', paragraphs: ['Verkossa lähetetty varaus on pyyntö. Varaus on voimassa, kun olemme vahvistaneet sen sinulle ja sopineet tarkan ajan.', 'Tarjouspyyntö ei ole varaus. Saat meiltä hinnan ja päätät itse, hyväksytkö sen.'] },
      { heading: 'Tuntihinta', paragraphs: ['Hinta on valitun palvelun tuntihinta, ja se sisältää arvonlisäveron, auton ja polttoaineen. Laskutus alkaa, kun saavumme noutopaikalle, ja päättyy, kun purku uudessa osoitteessa on valmis. Vähimmäisveloitus on 1 tunti, sen jälkeen laskutus jatkuu 30 minuutin jaksoissa.'] },
      { heading: 'Kiinteä hinta', paragraphs: ['Kiinteä hinta perustuu antamiisi tietoihin reitistä ja tavaroista. Jos ne muuttuvat olennaisesti, sovimme uudesta hinnasta kanssasi ennen työn aloittamista.'] },
      { heading: 'Maksaminen', paragraphs: ['Voit maksaa etukäteen tai muuton jälkeen kortilla, MobilePaylla, tilisiirrolla tai käteisellä. Verkossa etukäteen maksettu summa vähennetään loppulaskusta.'] },
      { heading: 'Peruutus ja muutokset', paragraphs: ['Voit perua varauksen maksutta viimeistään 48 tuntia ennen sovittua alkamisaikaa. Verkossa maksamasi ennakko palautetaan silloin kokonaan.', 'Jos perut myöhemmin, pidätämme ennakosta yhden tunnin hinnan ja palautamme loput.', 'Jos emme pysty tekemään sovittua työtä, palautamme ennakon kokonaan.', 'Jos päivä, osoite tai tavaramäärä muuttuu, ilmoita siitä meille mahdollisimman pian.'] },
      { heading: 'Arvoesineet', paragraphs: ['Emme kuljeta käteistä rahaa, koruja, kultaa, hopeaa tai muita vastaavia arvoesineitä. Pidä ne mukanasi muuton ajan.', 'Kerro meille ennen muuttopäivää, jos mukana on muita erityisen arvokkaita tai helposti särkyviä tavaroita, kuten taidetta tai antiikkia.'] },
      { heading: 'Ongelmatilanteet', paragraphs: ['Jos jokin ei mennyt niin kuin piti, ota meihin yhteyttä heti, kun huomaat asian. Lähetä kuvaus ja tarvittaessa kuvia sähköpostilla info@movexlogistics.fi tai WhatsAppilla.'] },
      { heading: 'Palveluntarjoaja', paragraphs: ['MoveX Logistics, Y-tunnus 3615629-3, Tampere. Puhelin +358 41 328 6939.'] },
    ],
    en: [
      { heading: 'Bookings and quote requests', paragraphs: ['A booking sent on the website is a request. It is confirmed once we have confirmed it to you and agreed the exact time.', 'A quote request is not a booking. We send you a price and you decide whether to accept it.'] },
      { heading: 'Hourly rate', paragraphs: ['The price is the hourly rate of the service you choose. It includes VAT, the van and fuel. Billing starts when we arrive at the pickup address and ends when unloading is done at the new address. The minimum charge is 1 hour, then billing continues in 30-minute steps.'] },
      { heading: 'Fixed price', paragraphs: ['A fixed price is based on the route and items you tell us about. If these change significantly, we agree a new price with you before starting the work.'] },
      { heading: 'Payment', paragraphs: ['You can pay in advance or after the move, by card, MobilePay, bank transfer or cash. Any amount paid online in advance is deducted from the final bill.'] },
      { heading: 'Cancellation and changes', paragraphs: ['You can cancel free of charge up to 48 hours before the agreed start time. Any advance paid online is then refunded in full.', 'If you cancel later than that, we keep the price of one hour from the advance and refund the rest.', 'If we cannot do the agreed job, we refund the advance in full.', 'If the date, address or amount of items changes, tell us as soon as possible.'] },
      { heading: 'Valuables', paragraphs: ['We do not transport cash, jewellery, gold, silver or similar valuables. Please keep them with you during the move.', 'Tell us before the moving day if you have other especially valuable or fragile items, such as art or antiques.'] },
      { heading: 'If something goes wrong', paragraphs: ['Contact us as soon as you notice a problem. Send a description, and photos if needed, by email to info@movexlogistics.fi or on WhatsApp.'] },
      { heading: 'Service provider', paragraphs: ['MoveX Logistics, Business ID 3615629-3, Tampere, Finland. Phone +358 41 328 6939.'] },
    ],
  },
};

const PAGES = [PRIVACY, TERMS];
export const getLegalPage = (path: string) => PAGES.find((p) => p.path === path || p.enPath === path);
export const legalPath = (page: LegalPage, lang: Lang) => `${lang === 'en' ? page.enPath : page.path}/`;
