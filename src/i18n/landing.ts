import { movingGuides } from './movingGuides';

export type Lang = 'fi' | 'en';

export interface LandingPage {
  path: string;
  navLabel: Record<Lang, string>;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  h1: Record<Lang, string>;
  intro: Record<Lang, string>;
  sections: Record<Lang, { heading: string; paragraphs: string[] }[]>;
  faq: Record<Lang, { q: string; a: string }[]>;
  /** Town/district page: listed in the footer and related links, not in the header menu. */
  area?: boolean;
  areas?: string[];
}

const prices = {
  fi: [
    'Pakettiauto + kuljettaja: 50 € / h',
    '1 muuttomies + auto: 75 € / h',
    '2 muuttomiestä + auto: 100 € / h',
    '3 muuttomiestä + auto: 125 € / h',
  ],
  en: [
    'Van + driver: €50 / h',
    '1 mover + van: €75 / h',
    '2 movers + van: €100 / h',
    '3 movers + van: €125 / h',
  ],
};

const priceNote = {
  fi: 'Hinnat sisältävät alv 25,5 %. Vähimmäisvaraus on yksi tunti, ja sen jälkeen laskutus jatkuu 30 minuutin jaksoissa. Lopullinen hinta riippuu työn sisällöstä, matkasta ja kantamisen tarpeesta.',
  en: 'Prices include Finnish VAT (25.5%). Minimum booking is one hour, after which billing continues in 30-minute steps. The final price depends on the job, distance and carrying needs.',
};

const area = {
  fi: 'Tuntihinnalla palvelemme Tampereella ja lähikunnissa: Nokia, Ylöjärvi, Pirkkala, Lempäälä ja Kangasala. Pidemmät matkat – muualle Pirkanmaalle tai muualle Suomeen, esimerkiksi Helsinkiin, Jyväskylään tai Ouluun – hinnoitellaan kiinteällä tarjouksella.',
  en: 'Hourly rates apply in Tampere and the nearby municipalities: Nokia, Ylöjärvi, Pirkkala, Lempäälä and Kangasala. Longer distances – elsewhere in Pirkanmaa or elsewhere in Finland, for example Helsinki, Jyväskylä or Oulu – are priced as a fixed quote.',
};

const areaHki = {
  fi: 'Pääkaupunkiseudulla palvelemme tuntihinnalla Helsingissä, Espoossa, Vantaalla ja lähikunnissa, kuten Kauniaisissa, Keravalla, Tuusulassa, Sipoossa ja Kirkkonummella. Nopeatkin keikat onnistuvat usein samana tai seuraavana päivänä. Kaukomuutot muualle Suomeen, esimerkiksi Tampereelle, hinnoitellaan kiinteällä tarjouksella.',
  en: 'In the Helsinki capital region we work at hourly rates in Helsinki, Espoo, Vantaa and nearby towns such as Kauniainen, Kerava, Tuusula, Sipoo and Kirkkonummi. Even urgent jobs are often possible the same or next day. Long-distance moves elsewhere in Finland, for example to Tampere, are priced as a fixed quote.',
};

export const landingPages: LandingPage[] = [
  {
    path: '/muuttopalvelu-tampere',
    navLabel: { fi: 'Muuttopalvelu Tampere', en: 'Moving service Tampere' },
    title: {
      fi: 'Muuttopalvelu ja muuttoauto kuljettajalla Tampere | MoveX',
      en: 'Moving Service in Tampere & Pirkanmaa | MoveX Logistics',
    },
    description: {
      fi: 'Tarvitsetko muuttoauton kuljettajalla Tampereella? MoveX tarjoaa pakettiauton ja kuljettajan 50 €/h (sis. ALV 25,5 %). Saatavilla myös kantoapu. Pyydä tarjous.',
      en: 'Moving service in Tampere and Pirkanmaa, Finland. Van and driver or 1–3 movers for local and long-distance moves. From €50/hour incl. VAT.',
    },
    h1: { fi: 'Muuttopalvelu Tampere', en: 'Moving service in Tampere' },
    intro: {
      fi: 'MoveX Logistics auttaa asunto-, talo- ja pienyritysmuutoissa Tampereella ja Pirkanmaalla. Järjestämme työhön sopivan kuljetuskaluston ja kuljettajan sekä tarvittaessa 1–3 muuttomiestä. Kalusto ja mahdolliset lastausratkaisut valitaan tavaroiden ja työn tarpeiden mukaan.',
      en: 'MoveX Logistics helps with apartment, house and small business moves in Tampere and Pirkanmaa. We arrange a suitable vehicle and driver, with 1–3 movers when needed. The vehicle and loading solution are selected according to the goods and job requirements.',
    },
    sections: {
      fi: [
        {
          heading: 'Muuttoapu Tampereella',
          paragraphs: [
            'Muuttoapu Tampereella voi tarkoittaa pelkkää kuljetusta tai apua tavaroiden kantamiseen, lastaukseen ja purkuun. Valitse tarpeeseesi pakettiauto ja kuljettaja tai 1–3 muuttomiestä. Jos etsit muuttoautoa kuljettajalla Tampereella tai pakettiautoa kuljettajalla Tampereella, tämä palvelu sopii kuljetukseen ilman omaa vuokra-autoa. Muuttomiehet Tampereella auttavat myös lastauksessa ja purussa. Kerro tarjouspyynnössä muuton tiedot, jotta saat sopivan hinnan tai tarjouksen.',
          ],
        },
        { heading: 'Muuttopalvelun hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: ['Palvelemme koko Tampereella, esimerkiksi keskustassa, Kalevassa, Kaupissa, Tammelassa, Hatanpäällä, Härmälässä, Hervannassa, Linnainmaalla, Lielahdessa ja Tesomalla.', area.fi] },
        {
          heading: 'Näin muutto etenee',
          paragraphs: [
            'Kerro muuton ajankohta, osoitteet ja tavaroiden määrä. Saat selkeän hinnan tai tarjouksen työn tietojen perusteella. Lisätietoja löydät myös oppaasta Muutto Tampereella: tarkistuslista.',
          ],
        },
      ],
      en: [
        {
          heading: 'Moving help in Tampere',
          paragraphs: [
            'Moving help in Tampere can mean transport only or help carrying, loading and unloading your belongings. Choose a van and driver or 1–3 movers to suit your needs. Share the move details to receive a suitable price or quote.',
          ],
        },
        { heading: 'Moving service prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: ['We cover all of Tampere, for example the city centre, Kaleva, Kauppi, Tammela, Hatanpää, Härmälä, Hervanta, Linnainmaa, Lielahti and Tesoma.', area.en] },
        {
          heading: 'How a move works',
          paragraphs: [
            'Tell us the moving date, addresses and amount of items. You get a clear price or a quotation based on the job details.',
          ],
        },
      ],
    },
    faq: {
      fi: [
        { q: 'Mitä muuttopalvelu Tampereella maksaa?', a: 'Pakettiauto ja kuljettaja maksavat 50 €/h, yksi muuttomies ja auto 75 €/h, kaksi muuttomiestä ja auto 100 €/h sekä kolme muuttomiestä ja auto 125 €/h. Hinnat sisältävät alv 25,5 %. Vähimmäisvaraus on yksi tunti.' },
        { q: 'Onko saatavilla edullista muuttopalvelua Tampereella?', a: 'Kyllä. Jos tavaraa on vähän tai tarvitset vain kuljetuksen, peruskuljetuspalvelu alkaen 50 €/h voi olla sopiva vaihtoehto. Valitsemme ajoneuvon ja tarvittavan kaluston tavaroiden sekä työn tietojen perusteella. Jos tarvitset kantoapua, voit valita yhden tai useamman muuttomiehen. Hinta vahvistetaan työn tietojen perusteella, ja kaikki ilmoitetut tuntihinnat sisältävät alv 25,5 %.' },
        { q: 'Mistä muuttoavun hinta muodostuu?', a: 'Hinta riippuu tavaroiden määrästä, nouto- ja toimitusosoitteista, ajomatkasta, kerroksista, hissistä ja tarvittavasta kantamisavusta. Kerro nämä tiedot tarjouspyynnössä, jotta voimme arvioida työn oikein.' },
        { q: 'Voinko pyytää kiinteän muuttohinnan?', a: 'Kyllä. Kerro muuton reitti, ajankohta, tavaroiden määrä ja kantamisen tarve. Arvioimme työn ja vahvistamme kiinteän tarjouksen ennen työn aloittamista, jos työn tiedot mahdollistavat luotettavan arvion.' },
        { q: 'Sisältyvätkö hinnat alv:n?', a: 'Kyllä. Kaikki näytetyt tuntihinnat sisältävät alv 25,5 %.' },
        { q: 'Mikä on vähimmäisvaraus?', a: 'Vähimmäisvaraus on yksi tunti. Sen jälkeen laskutus jatkuu 30 minuutin jaksoissa.' },
        { q: 'Autatteko kantamisessa?', a: 'Kyllä. Kanto-, lastaus- ja purkuapua saa 1, 2 tai 3 muuttomiehen palvelulla. Pakettiauto + kuljettaja on tarkoitettu pääasiassa kuljetukseen.' },
      ],
      en: [
        { q: 'How much does a moving service in Tampere cost?', a: 'Van and driver cost €50/hour, one mover with a van €75/hour, two movers with a van €100/hour and three movers with a van €125/hour. Finnish VAT (25.5%) is included. Minimum booking is one hour.' },
        { q: 'Do you offer an affordable moving service in Tampere?', a: 'Yes. If you have a smaller load or mainly need transport, a van and driver from €50/hour may be a cost-conscious option. If you need carrying help, you can add one or more movers. The price is confirmed based on the job details, and all listed hourly prices include Finnish VAT (25.5%).' },
        { q: 'What affects the price of moving help?', a: 'The price depends on the amount of belongings, pickup and delivery addresses, driving distance, floors, elevator access and carrying help required. Include these details in your quote request so we can assess the job accurately.' },
        { q: 'Can I request a fixed moving price?', a: 'Yes. Share the route, preferred date, amount of belongings and carrying needs. We assess the job and confirm a fixed quote before starting when the details allow a reliable estimate.' },
        { q: 'Do the prices include VAT?', a: 'Yes. All hourly prices shown include Finnish VAT (25.5%).' },
        { q: 'What is the minimum booking?', a: 'The minimum booking is one hour. After that, billing continues in 30-minute steps.' },
        { q: 'Do you help with carrying?', a: 'Yes. Carrying, loading and unloading help is included with the 1, 2 or 3 mover services. Van + driver is mainly for transport.' },
      ],
    },
  },
  {
    path: '/muuttofirma-tampere',
    navLabel: { fi: 'Muuttofirma Tampere', en: 'Moving company Tampere' },
    title: {
      fi: 'Muuttofirma Tampere ja Pirkanmaa | MoveX Logistics',
      en: 'Moving Company in Tampere, Finland | MoveX Logistics',
    },
    description: {
      fi: 'Muuttofirma Tampereella ja Pirkanmaalla: koti- ja pienyritysmuutot, muuttoapu ja kuljetukset. Pakettiauto + kuljettaja 50 €/h (sis. alv). Pyydä tarjous.',
      en: 'Moving company in Tampere and Pirkanmaa, Finland. Home and small business moves, van and driver from €50/hour incl. VAT. Request a quote.',
    },
    h1: { fi: 'Muuttofirma Tampere', en: 'Moving company in Tampere' },
    intro: {
      fi: 'MoveX Logistics on tamperelainen muutto- ja kuljetusyritys (Y-tunnus 3615629-3). Tarjoamme ammattimaisen kuljettajan, pakettiauton sekä muutto- ja kiinnityskaluston.',
      en: 'MoveX Logistics is a Tampere-based moving and transport company (business ID 3615629-3). We provide a professional driver, a van and moving and securing equipment.',
    },
    sections: {
      fi: [
        { heading: 'Muuttofirman palvelut', paragraphs: ['Asunto-, talo- ja pienyritysmuutot, huonekalu- ja esinekuljetukset, pakettiauto + kuljettaja sekä kaukokuljetus ympäri Suomea kiinteällä tarjouksella.'] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Paikallinen muuttofirma Pirkanmaalla', paragraphs: ['Palvelemme Tampereella sekä lähikunnissa Pirkkalassa, Nokialla, Ylöjärvellä, Lempäälässä ja Kangasalla. Voit pyytää tarjouksen esimerkiksi asunnon muutosta, muuttoautosta kuljettajalla tai yksittäisten huonekalujen ja kodinkoneiden kuljetuksesta. Kerro nouto- ja toimitusosoitteet, tavaroiden määrä sekä mahdollinen kantoavun tarve, niin arvioimme työhön sopivan palvelun ja hinnan. Tarjoamme tuntiperusteisen palvelun ja mahdollisuuksien mukaan etukäteen sovitun kiinteän tarjouksen. Pidemmät muutot ja kuljetukset Tampereelta muualle Suomeen hinnoitellaan koko reitin ja työn tietojen perusteella.'] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: 'Moving company services', paragraphs: ['Apartment, house and small business moves, furniture and item transport, van + driver, and long-distance transport across Finland with a fixed quotation.'] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Local movers in Pirkanmaa', paragraphs: ['We serve Tampere, Nokia, Ylöjärvi, Pirkkala, Lempäälä and Kangasala. Share your pickup and delivery addresses, volume of belongings, floor and lift access, and preferred date. Ask for an hourly service or a fixed quote based on the job details. For moves to other parts of Finland, we price the complete route.'] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Mitä muuttofirman hinta sisältää?', a: 'Tuntihinta sisältää pakettiauton ja kuljettajan tai valitsemasi muuttomiehet. Hinnat sisältävät alv 25,5 %.' },
        { q: 'Toimitteko Tampereen ulkopuolella?', a: 'Kyllä. Toimimme Pirkanmaalla ja kuljetamme ympäri Suomea tarjouksella.' },
        { q: 'Kuinka tarjouksen saa?', a: 'Kerro työn tiedot tarjouslomakkeella, WhatsAppilla tai puhelimitse, niin saat selkeän hinnan tai tarjouksen.' },
      ],
      en: [
        { q: 'What does the price include?', a: 'The hourly price includes a van and driver or your chosen movers. Prices include Finnish VAT (25.5%).' },
        { q: 'Do you work outside Tampere?', a: 'Yes. We operate in Pirkanmaa and transport across Finland by quotation.' },
        { q: 'How do I get a quote?', a: 'Send the job details via the quote form, WhatsApp or phone and you will get a clear price or quotation.' },
      ],
    },
  },
  {
    path: '/huonekalukuljetus-tampere',
    navLabel: { fi: 'Huonekalukuljetus Tampere', en: 'Furniture transport Tampere' },
    title: {
      fi: 'Huonekalukuljetus Tampere – sohva ja Tori-noudot alk. 50 € | MoveX',
      en: 'Furniture Transport in Tampere | MoveX Logistics',
    },
    description: {
      fi: 'Sohvan, sängyn ja kodinkoneen kuljetus Tampereella. Myös Tori.fi- ja IKEA-noudot. Pakettiauto ja kuljettaja 50 €/h, sis. alv. Pyydä hinta WhatsAppilla.',
      en: 'Furniture transport in Tampere for sofas, beds, appliances and Tori.fi purchases. Van and driver from €50/hour, including Finnish VAT (25.5%).',
    },
    h1: { fi: 'Huonekalukuljetus Tampere', en: 'Furniture transport in Tampere' },
    intro: {
      fi: 'Kuljetamme sohvia, sänkyjä, pöytiä ja kodinkoneita Tampereella ja Pirkanmaalla. Huonekalujen nouto onnistuu esimerkiksi Tori.fi-myyjältä tai IKEAsta ja muista liikkeistä. IKEA-kuljetus Tampereella sekä Tori.fi-noutopalvelu sovitaan tavaran koon ja reitin mukaan.',
      en: 'We transport sofas, beds, tables, appliances, Tori.fi purchases, store pickups and other suitable items in Tampere and Pirkanmaa.',
    },
    sections: {
      fi: [
        {
          heading: 'Sohvan, sängyn ja kodinkoneen kuljetus Tampereella',
          paragraphs: [
            'Tarjoamme sohvan kuljetusta Tampereella, sängyn kuljetusta Tampereella sekä pesukoneen ja muun kodinkoneen kuljetusta Tampereella. Huonekalukuljetus sopii myös IKEA-kuljetukseen Tampereella, Tori.fi-noutopalveluun, huonekalujen noutoon kaupasta tai yksittäisen huonekalun kuljetukseen. Voimme siirtää esimerkiksi sohvan, pöydän tai sängyn sovittuun osoitteeseen. Kerro etukäteen esineen mitat, paino, kerrokset, hissin saatavuus ja tarvitaanko kantoapua.',
          ],
        },
        { heading: 'Huonekalukuljetuksen hinta', paragraphs: ['Pakettiauto + kuljettaja alkaen 50 € / h.', priceNote.fi] },
        { heading: 'Kerro tarjouspyynnössä', paragraphs: ['Esineen koko ja paino, nouto- ja toimitusosoite, kerrokset ja hissi sekä tarvitaanko kantoapua. Näin saat mahdollisimman tarkan arvion. Lue lisää oppaasta Huonekalukuljetus Tampereella: mitä kannattaa ilmoittaa?'] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'Sofa, bed and appliance transport in Tampere',
          paragraphs: [
            'We offer sofa transport, bed moving and washing machine or other appliance transport in Tampere. We can collect furniture from a Tori.fi seller or a shop and deliver it to the agreed address. Please share the item dimensions and weight, floors, elevator access and whether carrying help is needed.',
          ],
        },
        { heading: 'Furniture transport price', paragraphs: ['Van + driver from €50 / h.', priceNote.en] },
        { heading: 'What to tell us in your request', paragraphs: ['Item size and weight, pickup and delivery addresses, floors and elevator, and whether you need carrying help. This gives you the most accurate estimate.'] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Voitteko kuljettaa huonekaluja?', a: 'Kyllä. Kuljetamme sohvia, sänkyjä, pöytiä, kodinkoneita, Tori.fi-ostoksia, kauppanoutoja ja muita sopivia esineitä.' },
        { q: 'Autatteko kantamisessa?', a: 'Kyllä. Kanto-, lastaus- ja purkuapua saa 1, 2 tai 3 muuttomiehen palvelulla. Pakettiauto + kuljettaja on tarkoitettu pääasiassa kuljetukseen.' },
        { q: 'Mikä on vähimmäisvaraus?', a: 'Vähimmäisvaraus on yksi tunti. Sen jälkeen laskutus jatkuu 30 minuutin jaksoissa.' },
      ],
      en: [
        { q: 'Can you transport furniture?', a: 'Yes. We transport sofas, beds, tables, appliances, Tori.fi purchases, store pickups and other suitable items.' },
        { q: 'Do you help with carrying?', a: 'Yes. Carrying, loading and unloading help is included with the 1, 2 or 3 mover services. Van + driver is mainly for transport.' },
        { q: 'What is the minimum booking?', a: 'The minimum booking is one hour. After that, billing continues in 30-minute steps.' },
      ],
    },
  },
{
    path: '/pieni-muutto-tampere',
    navLabel: { fi: 'Pieni muutto Tampere', en: 'Small move Tampere' },
    title: {
      fi: 'Pieni muutto Tampereella | Yksiö ja opiskelijamuutto – MoveX',
      en: 'Small Move in Tampere | MoveX Logistics',
    },
    description: {
      fi: 'Pieni muutto tai yksiön muutto Tampereella? Pakettiauto + kuljettaja 50 €/h (sis. ALV 25,5 %). Saatavilla myös kantoapu. Pyydä tarjous verkossa tai WhatsAppilla.',
      en: 'Small moves in Tampere: studio flats, student moves and a few items. Van and driver from €50/hour, Finnish VAT included.',
    },
    h1: { fi: 'Pieni muutto Tampere', en: 'Small move in Tampere' },
    intro: {
      fi: 'Kaikki muutot eivät vaadi suurta muuttoautoa tai kokonaista muuttopalvelua. MoveX Logistics auttaa pienissä asuntomuuttoissa, opiskelijamuutoissa ja silloin, kun siirrettävänä on vain muutama huonekalu tai laatikko Tampereella ja Pirkanmaalla.',
      en: 'Not every move needs a large moving truck or a full-service crew. MoveX Logistics helps with studio and student moves, a few pieces of furniture and smaller loads in Tampere and Pirkanmaa.',
    },
    sections: {
      fi: [
        {
          heading: 'Milloin pieni muuttoapu sopii?',
          paragraphs: [
            'Pieni muutto Tampereella voi olla yksiön muutto, opiskelijamuutto, pienen asunnon muutto tai osamuutto, jossa siirretään vain osa kodin tavaroista. MoveX kuljettaa myös muuttolaatikoita ja muutamia huonekaluja. Kerro tavaroiden määrä ja suurimmat esineet, jotta voimme järjestää työhön sopivan kuljetuskaluston ja tarvittavan kantoavun.',
          ],
        },
        {
          heading: 'Pienen muuton hinnat',
          paragraphs: [
            'Pakettiauto + kuljettaja: 50 € / h',
            '1 muuttomies + auto: 75 € / h',
            '2 muuttomiestä + auto: 100 € / h',
            priceNote.fi,
          ],
        },
        {
          heading: 'Miten saat tarkan tarjouksen?',
          paragraphs: [
            'Ilmoita nouto- ja toimitusosoitteet, toivottu päivä, kerrokset, hissin saatavuus ja suurimmat tavarat. Jos tarvitset vain kuljetuksen, pakettiauto + kuljettaja voi riittää. Jos tavarat pitää kantaa portaissa, valitse myös muuttomiehiä.',
            area.fi,
          ],
        },
      ],
      en: [
        {
          heading: 'When is a small moving service suitable?',
          paragraphs: [
            'A small move may be a studio or student flat, a few pieces of furniture, boxes or items going to storage. Tell us how much you have and list the largest items so we can estimate the right vehicle and carrying help.',
          ],
        },
        {
          heading: 'Small move prices',
          paragraphs: [
            'Van + driver: €50 / hour',
            '1 mover + van: €75 / hour',
            '2 movers + van: €100 / hour',
            priceNote.en,
          ],
        },
        {
          heading: 'How to get an accurate quote',
          paragraphs: [
            'Share the pickup and delivery addresses, preferred date, floors, elevator access and largest items. Van + driver may be enough if you only need transport. Add movers if items need to be carried up or down stairs.',
            area.en,
          ],
        },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko pieni muutto Tampereella maksaa?', a: 'Pakettiauto ja kuljettaja maksavat 50 €/h ja 1 muuttomies sekä auto 75 €/h. Hinnat sisältävät alv 25,5 %. Lopullinen hinta riippuu reitistä, tavaroista ja kantoavusta.' },
        { q: 'Mistä muuttoavun hinta muodostuu?', a: 'Hintaan vaikuttavat nouto- ja toimitusosoitteet, ajomatka, tavaroiden määrä ja koko, kerrokset, hissi sekä tarvittavien muuttomiesten määrä. Kerro nämä tiedot tarjouspyynnössä.' },
        { q: 'Autatteko opiskelijamuutoissa ja yksiöissä?', a: 'Kyllä. Voimme auttaa pienissä asuntomuuttoissa, yksiön muutoissa ja opiskelijamuutoissa Tampereella sekä lähikunnissa.' },
        { q: 'Voinko kuljettaa vain muutaman huonekalun tai laatikon?', a: 'Kyllä. Kerro kuljetettavien tavaroiden mitat, paino ja määrä. Valitsemme työn mukaan sopivan ajoneuvon ja järjestämme tarvittaessa suuremman kuljetuskaluston.' },
        { q: 'Pitääkö minun kantaa tavarat itse?', a: 'Voit valita pelkän pakettiauton ja kuljettajan tai lisätä 1–3 muuttomiestä kantamiseen, lastaukseen ja purkuun.' },
      ],
      en: [
        { q: 'How much does a small move in Tampere cost?', a: 'Van and driver cost €50/hour, and one mover with a van costs €75/hour. Finnish VAT (25.5%) is included. The final price depends on the route, items and carrying needs.' },
        { q: 'What affects the price of moving help?', a: 'The price depends on pickup and delivery addresses, driving distance, the amount and size of items, floors, elevator access and the number of movers needed. Include these details in your quote request.' },
        { q: 'Do you help with student and studio moves?', a: 'Yes. We help with small home moves, studio flat moves and student moves in Tampere and nearby municipalities.' },
        { q: 'Can you move just a few pieces of furniture or boxes?', a: 'Yes. We assess the job details and arrange a suitable transport solution for a small load or a few items.' },
        { q: 'Do I have to carry everything myself?', a: 'Choose van + driver only, or add 1–3 movers for carrying, loading and unloading.' },
      ],
    },
  },
  {
    path: '/kuljetuspalvelu-tampere',
    navLabel: { fi: 'Kuljetuspalvelu Tampere', en: 'Transport service Tampere' },
    title: {
      fi: 'Kuljetuspalvelu ja tavarakuljetus Tampere | MoveX Logistics',
      en: 'Transport and Delivery Service in Tampere | MoveX Logistics',
    },
    description: {
      fi: 'Kuljetuspalvelu ja tavarakuljetus Tampereella: tavarat, paketit, huonekalut, myymälänoudot ja sopivat lavakuljetukset. Pakettiauto ja kuljettaja alkaen 50 €/h.',
      en: 'Transport and delivery in Tampere for goods, parcels, furniture, store pickups and suitable pallet loads. Van and driver from €50/hour, VAT included.',
    },
    h1: { fi: 'Kuljetuspalvelu ja tavarakuljetus Tampere', en: 'Transport and delivery service in Tampere' },
    intro: {
      fi: 'MoveX Logistics tarjoaa monipuolisia kuljetus- ja toimituspalveluja Tampereella ja Pirkanmaalla. Kuljetamme huonekaluja, kodinkoneita, paketteja, laatikoita, yritysten tavaroita, myymäläostoksia ja sopivia lavakuormia. Saatavilla pakettiauto ja kuljettaja tai erikseen sovittava kantoapu.',
      en: 'MoveX Logistics provides transport and delivery services in Tampere and Pirkanmaa. We transport furniture, appliances, parcels, boxes, business goods, store purchases and suitable pallet loads, with a van and driver and carrying help by arrangement.',
    },
    sections: {
      fi: [
        {
          heading: 'Mitä voimme kuljettaa?',
          paragraphs: [
            'Tarjoamme tavarakuljetusta Tampereella ja kuljetuspalvelua Pirkanmaalla huonekaluille, kodinkoneille, laatikoille, toimistotarvikkeille, yritysten tavaraerille, myymäläostoksille sekä Tori.fi- ja Facebook Marketplace -hankinnoille. Palveluun kuuluu myös tavaran kuljetus Tampereella, noutopalvelu ja kauppanouto sovitusta liikkeestä. EUR- ja FIN-lavojen kuljetukset sovitaan etukäteen. MoveX järjestää kuorman mukaan sopivan auton.',
            'Kuljetuskalusto valitaan kuorman ja työn tarpeiden mukaan. Tarvittaessa järjestämme myös suuremman auton. EUR- ja FIN-lavojen lastauksesta ja purusta sovitaan etukäteen.',
          ],
        },
        {
          heading: 'Kuljetuksen hinta',
          paragraphs: [
            'Peruskuljetuspalvelun hinta alkaen 50 € / h. Hinta sisältää kuljettajan ja soveltuvan peruskaluston; suurempi tai erikoiskalusto hinnoitellaan työn mukaan. Hinnat sisältävät alv 25,5 %. Vähimmäisvaraus on yksi tunti, minkä jälkeen laskutus jatkuu 30 minuutin jaksoissa. Yritysten tavarakuljetukset, lavakuormat ja pidemmät reitit hinnoitellaan työn tietojen perusteella tarjouksella.',
            'Kerro tarjouspyynnössä nouto- ja toimitusosoitteet, esineen mitat ja paino sekä se, tarvitsetko kantoapua. Näiden tietojen avulla voimme arvioida työn hinnan.',
          ],
        },
        {
          heading: 'Tampere ja Pirkanmaa',
          paragraphs: [
            area.fi,
            'Jos kuljetus alkaa tai päättyy Tampereen ulkopuolelle, pyydä tarjous koko reitille. Vahvistamme hinnan työn tietojen perusteella ennen sovittua kuljetusta.',
          ],
        },
      ],
      en: [
        {
          heading: 'What can we transport?',
          paragraphs: [
            'We transport furniture, appliances, parcels, boxes, office supplies, business goods, store purchases and items bought through Tori.fi or Facebook Marketplace. EUR and FIN pallet transport can also be arranged in advance.',
            'We arrange a vehicle that suits the load, and a larger one when needed. EUR and FIN pallet transport can be quoted once the load and site details are known.',
          ],
        },
        {
          heading: 'Transport price',
          paragraphs: [
            'Van + driver from €50 / hour. Finnish VAT (25.5%) is included. The minimum booking is one hour, then billing continues in 30-minute steps. Business goods, pallet loads and longer routes are quoted based on the job details.',
            'Include the pickup and delivery addresses, item dimensions and weight, and whether you need carrying help. This helps us estimate the job accurately.',
          ],
        },
        {
          heading: 'Tampere and Pirkanmaa',
          paragraphs: [
            area.en,
            'For a transport job starting or ending outside Tampere, request a quote for the complete route. We confirm the price based on the job details before the agreed transport.',
          ],
        },
      ],
    },
    faq: {
      fi: [
        { q: 'Onko saatavilla muuttoauto kuljettajalla Tampereella?', a: 'Kyllä. Kuljetuspalvelun hinnat alkavat 50 €/h (sis. alv 25,5 %). Sopiva ajoneuvo valitaan työn ja kuorman mukaan. Vähimmäisvaraus on yksi tunti.' },
        { q: 'Voitteko kuljettaa sohvan tai pesukoneen?', a: 'Kyllä. Järjestämme kuljetukseen sopivan kaluston tavaran tietojen perusteella. Kerro nouto- ja toimitusosoitteet, kerrokset, hissin saatavuus ja tarvitaanko kantoapua.' },
        { q: 'Voitteko noutaa huonekalun Tori.fi-myyjältä?', a: 'Kyllä. Kerro nouto- ja toimitusosoite, esineen koko sekä tarvitaanko kantamista molemmissa päissä.' },
        { q: 'Sisältääkö 50 €/h hinta arvonlisäveron?', a: 'Kyllä. Kuljetuspalvelun hinta alkaa 50 €/h, ja alv 25,5 % sisältyy ilmoitettuun hintaan. Ajoneuvo valitaan työn tarpeiden mukaan.' },
        { q: 'Onko saatavilla edullista kuljetuspalvelua Tampereella?', a: 'Kyllä. Pienelle kuormalle tai yksittäiselle huonekalulle pakettiauto ja kuljettaja alkaen 50 €/h voi olla sopiva vaihtoehto. Kerro tavaran koko, paino ja nouto- sekä toimitusosoitteet, jotta voimme arvioida kuljetuksen hinnan etukäteen.' },
        { q: 'Voitteko kuljettaa yritysten tavaroita ja lavoja?', a: 'Kyllä. Sovimme yritysten tavara- ja lavakuljetuksista kuorman ja reitin perusteella. Järjestämme kuormaan sopivan auton. Lastauksesta ja purusta sovitaan etukäteen.' },
        { q: 'Kuljetatteko paketteja ja myymäläostoksia?', a: 'Kyllä. Voimme noutaa ja toimittaa sopivia paketteja, huonekaluja, kodinkoneita ja myymäläostoksia Tampereella ja Pirkanmaalla.' },
        { q: 'Voitteko kuljettaa tavaroita Tampereen ulkopuolelle?', a: 'Kyllä. Pirkanmaan ulkopuolisista ja pidemmistä kuljetuksista annamme tarjouksen koko reitin ja työn tietojen perusteella.' },
      ],
      en: [
        { q: 'Do you offer a van with a driver in Tampere?', a: 'Yes. A van and driver cost from €50/hour, including Finnish VAT (25.5%). The minimum booking is one hour.' },
        { q: 'Can you transport a sofa or washing machine?', a: 'Yes. We arrange suitable transport equipment based on the item details. Share the pickup and delivery addresses, floors, elevator access and whether carrying help is needed.' },
        { q: 'Can you collect furniture from a Tori.fi seller?', a: 'Yes. Share the pickup and delivery addresses, item size and whether carrying help is needed at either location.' },
        { q: 'Does the €50/hour price include VAT?', a: 'Yes. Van + driver starts at €50/hour, including Finnish VAT (25.5%).' },
        { q: 'Do you offer affordable transport in Tampere?', a: 'Yes. For a small load or a single piece of furniture, a van and driver from €50/hour may be a suitable option. Share the item size, weight, pickup and delivery addresses so we can estimate the price in advance.' },
        { q: 'Can you transport business goods and pallets?', a: 'Yes. Business goods and pallet transport can be arranged based on the load and route. We arrange a vehicle that suits the load. Loading and unloading are agreed in advance.' },
        { q: 'Do you deliver parcels and store purchases?', a: 'Yes. We can collect and deliver suitable parcels, furniture, appliances and store purchases in Tampere and Pirkanmaa.' },
        { q: 'Can you transport items outside Tampere?', a: 'Yes. We quote transport outside Pirkanmaa and longer routes based on the complete route and job details.' },
      ],
    },
  },

  {
    path: '/muuttopalvelu-hinta-tampere',
    navLabel: { fi: 'Muuttopalvelun hinta', en: 'Moving cost Tampere' },
    title: {
      fi: 'Muuttoapu ja muuttopalvelun hinta Tampere – hinnasto | MoveX',
      en: 'Moving Costs in Tampere, Finland | MoveX Logistics',
    },
    description: {
      fi: 'Muuttopalvelun hinta Tampereella alkaen 50 €/h. Vertaa MoveX Logisticsin selkeitä tuntihintoja, katso mistä muuton hinta muodostuu ja pyydä tarjous.',
      en: 'Moving costs in Tampere, Finland: van and driver from €50/hour. Compare clear hourly rates, understand what affects the price and request a quote.',
    },
    h1: { fi: 'Muuttopalvelun hinta Tampereella', en: 'Moving costs in Tampere, Finland' },
    intro: {
      fi: 'Muuttopalvelun hinta riippuu siitä, tarvitsetko vain pakettiauton ja kuljettajan vai myös muuttomiehiä kantamiseen. MoveX Logistics ilmoittaa tuntihinnat selkeästi etukäteen. Palvelemme Tampereella ja Pirkanmaalla sekä annamme tarjouksia pidemmistä kuljetuksista ympäri Suomen.',
      en: 'The cost of a moving service depends on whether you need only a van and driver or movers to carry your belongings as well. MoveX Logistics publishes clear hourly rates in advance. We serve Tampere and Pirkanmaa and quote for longer moves across Finland.',
    },
    sections: {
      fi: [
        {
          heading: 'Muuttopalvelun tuntihinnat',
          paragraphs: [
            'Pakettiauto + kuljettaja: 50 € / h',
            '1 muuttomies + auto: 75 € / h',
            '2 muuttomiestä + auto: 100 € / h',
            '3 muuttomiestä + auto: 125 € / h',
            'Kaikki hinnat sisältävät alv 25,5 %. Vähimmäisvaraus on yksi tunti, minkä jälkeen laskutus jatkuu 30 minuutin jaksoissa. Pakettiauto + kuljettaja sopii ensisijaisesti kuljetukseen. Muuttomiehet auttavat kantamisessa, lastauksessa ja purkamisessa.',
          ],
        },
        {
          heading: 'Esimerkki: yksiön muutto tunnissa',
          paragraphs: [
            'Joulukuussa 2026 siirsimme yksiön tavarat Toijalassa yhdessä tunnissa. Osoitteet olivat lähellä toisiaan. Jokainen muutto on erilainen, ja maksat vain toteutuneesta ajasta.',
          ],
        },
        {
          heading: 'Mistä muuton hinta muodostuu?',
          paragraphs: [
            'Muuton hintaan vaikuttavat nouto- ja toimitusosoitteiden välinen matka, tavaroiden määrä ja koko, kerrokset, hissin saatavuus sekä se, kuinka monta henkilöä tarvitaan kantamiseen. Myös pysäköinti, pitkät kantomatkat, huonekalujen purkaminen ja erityisen painavat esineet voivat vaikuttaa työn kestoon.',
            'Tarkan arvion saamiseksi ilmoita tarjouspyynnössä molemmat osoitteet, muuttopäivä, asunnon koko, kerrokset, hissit ja suurimmat huonekalut. Valokuvat auttavat arvioimaan tavaramäärää.',
          ],
        },
        {
          heading: 'Tuntihinta vai kiinteä muuttohinta?',
          paragraphs: [
            'Tuntihinta sopii usein pieniin ja paikallisiin muuttoihin, kun työn määrä on kohtuullisen helppo arvioida. Kiinteää tarjousta kannattaa pyytää, kun reitti, tavaramäärä ja kantamisen tarve ovat tiedossa. Vahvistamme sovitun hinnan ennen työn aloittamista, kun tiedot riittävät luotettavaan arvioon.',
            'Emme lupaa yhtä samaa kokonaishintaa kaikille muutoille, koska esimerkiksi hissitön kerrostalo ja pitkä kantomatka voivat muuttaa työn kestoa merkittävästi.',
          ],
        },
        {
          heading: 'Näin voit pitää muuton kustannukset kurissa',
          paragraphs: [
            'Jos etsit edullista muuttoapua Tampereella, valitse palvelu työn todellisen tarpeen mukaan: pelkkä pakettiauto ja kuljettaja maksaa 50 €/h, ja kantamiseen voi lisätä muuttomiehiä. Pakkaa pienet tavarat valmiiksi, merkitse laatikot ja varmista, että muuttoautolle on tilaa pysähtyä. Kerro etukäteen purettavat huonekalut sekä painavat tai hankalan kokoiset esineet, jotta työ voidaan suunnitella oikein.',
            'Jos tarvitset vain kuljetuksen, pakettiauto ja kuljettaja voi olla edullisempi vaihtoehto kuin muuttomiehillä varustettu palvelu. Jos et pysty kantamaan itse, valitse sopiva määrä muuttomiehiä turvallista lastausta ja purkua varten.',
          ],
        },
        {
          heading: 'Muuttopalvelu Tampereella ja Pirkanmaalla',
          paragraphs: [
            'Palvelemme Tampereella sekä lähialueilla, kuten Pirkkalassa, Nokialla, Ylöjärvellä, Lempäälässä ja Kangasalla. Pidemmät kuljetukset onnistuvat eri puolille Suomea tarjouksella. Pitkissä kuljetuksissa tarjous perustuu koko ajoreittiin ja työn sisältöön.',
            'Pyydä tarjous MoveX Logisticsilta ja kerro muuton tiedot. Voit valita tuntihinnan, pyytää kiinteän tarjouksen tai pyytää meitä suosittelemaan sopivaa vaihtoehtoa.',
          ],
        },
      ],
      en: [
        {
          heading: 'Hourly moving service prices',
          paragraphs: [
            'Van + driver: €50 / hour',
            '1 mover + van: €75 / hour',
            '2 movers + van: €100 / hour',
            '3 movers + van: €125 / hour',
            'All prices include Finnish VAT (25.5%). The minimum booking is one hour, followed by 30-minute billing increments. Van + driver is mainly for transport. Movers help with carrying, loading and unloading.',
          ],
        },
        {
          heading: 'Example: a studio moved in one hour',
          paragraphs: [
            'In December 2026 we moved the contents of a studio in Toijala in one hour. The addresses were close to each other. Every move is different, and you pay only for the time it takes.',
          ],
        },
        {
          heading: 'What affects the cost of a move?',
          paragraphs: [
            'The price depends on the distance between the pickup and delivery addresses, the amount and size of belongings, floors, elevator access and the number of people needed for carrying. Parking, long carrying distances, furniture disassembly and unusually heavy items can also affect the time required.',
            'For an accurate estimate, include both addresses, the moving date, home size, floors, elevator access and your largest items. Photos can help us assess the volume.',
          ],
        },
        {
          heading: 'Hourly rate or fixed moving quote?',
          paragraphs: [
            'An hourly rate often works well for smaller local moves when the workload is reasonably clear. A fixed quote is useful when the route, volume and carrying requirements are known. We confirm the agreed price before starting when the information is sufficient for a reliable estimate.',
            'There is no single total price that fits every move: stairs without a lift and long carrying distances can significantly change the time required.',
          ],
        },
        {
          heading: 'How to keep moving costs under control',
          paragraphs: [
            'Pack smaller items in advance, label boxes and make sure the van has a suitable place to stop. Tell us which furniture needs dismantling and identify heavy or awkward items before moving day. This helps us plan the work and avoid delays.',
            'If you only need transport, a van and driver may cost less than a service with movers. If you cannot carry items yourself, choose enough movers for safe loading and unloading.',
          ],
        },
        {
          heading: 'Moving services in Tampere and Pirkanmaa',
          paragraphs: [
            'We serve Tampere and nearby areas including Pirkkala, Nokia, Ylöjärvi, Lempäälä and Kangasala. Longer-distance transport across Finland is available by quotation. Long-distance quotes are based on the complete driving route and the work required.',
            'Request a quote from MoveX Logistics and share your moving details. You can choose an hourly rate, ask for a fixed quote or ask us to recommend a suitable option.',
          ],
        },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko muuttopalvelu maksaa Tampereella?', a: 'MoveX Logisticsin pakettiauto ja kuljettaja maksavat 50 €/h. Yksi muuttomies ja auto maksavat 75 €/h, kaksi 100 €/h ja kolme 125 €/h. Hinnat sisältävät alv 25,5 %.' },
        { q: 'Onko tuntihinnassa vähimmäisveloitus?', a: 'Kyllä. Vähimmäisvaraus on yksi tunti. Sen jälkeen laskutus jatkuu 30 minuutin jaksoissa.' },
        { q: 'Voinko saada kiinteän muuttohinnan?', a: 'Kyllä. Lähetä reitti, muuttopäivä, tavaramäärä, kerrokset ja kantoavun tarve. Vahvistamme kiinteän tarjouksen, kun tiedot riittävät luotettavaan arvioon.' },
        { q: 'Sisältävätkö hinnat arvonlisäveron?', a: 'Kyllä. Ilmoitetut tuntihinnat sisältävät Suomen arvonlisäveron 25,5 %.' },
        { q: 'Miten saan tarkan tarjouksen muutosta?', a: 'Ilmoita nouto- ja toimitusosoitteet, muuttopäivä, kerrokset, hissi, asunnon koko ja suurimmat tavarat. Lisää tarvittaessa kuvia.' },
      ],
      en: [
        { q: 'How much does a moving service cost in Tampere?', a: 'MoveX Logistics charges €50/hour for a van and driver, €75/hour for one mover and a van, €100/hour for two movers and a van, and €125/hour for three movers and a van. Finnish VAT (25.5%) is included.' },
        { q: 'Is there a minimum booking?', a: 'Yes. The minimum booking is one hour, followed by 30-minute billing increments.' },
        { q: 'Can I get a fixed moving quote?', a: 'Yes. Send the route, moving date, volume, floors and carrying requirements. We confirm a fixed quote when the details allow a reliable estimate.' },
        { q: 'Do the prices include VAT?', a: 'Yes. All published hourly rates include Finnish VAT at 25.5%.' },
        { q: 'What information is needed for an accurate quote?', a: 'Share the pickup and delivery addresses, moving date, floors, elevator access, home size and largest items. Add photos if useful.' },
      ],
    },
  },

  {
    path: '/ikea-kuljetus-tampere',
    navLabel: { fi: 'IKEA-kuljetus Tampere', en: 'IKEA delivery Tampere' },
    title: {
      fi: 'IKEA-kuljetus Tampere – nouto ja kotiinkuljetus | MoveX Logistics',
      en: 'IKEA Delivery in Tampere – Pickup & Home Delivery | MoveX',
    },
    description: {
      fi: 'IKEA-kuljetus Tampereella ja Pirkanmaalla: noudamme huonekalut ja paketit myymälästä tai noutopisteestä kotiisi. Pakettiauto + kuljettaja 50 €/h sis. alv.',
      en: 'IKEA delivery in Tampere and Pirkanmaa: we collect your furniture and boxes from the store or pickup point and bring them home. Van and driver €50/h incl. VAT.',
    },
    h1: { fi: 'IKEA-kuljetus Tampereella', en: 'IKEA delivery in Tampere' },
    intro: {
      fi: 'Ostitko sängyn, sohvan, kaapin tai monta pakettia IKEAsta, mutta auto on liian pieni? MoveX Logistics noutaa ostokset puolestasi tai yhdessä kanssasi ja toimittaa ne kotiovelle Tampereella ja Pirkanmaalla. Järjestämme tavaramäärään sopivan auton ja tarvittaessa kantoapua.',
      en: 'Bought a bed, sofa, wardrobe or a stack of flat-pack boxes at IKEA but your car is too small? MoveX Logistics collects the items for you or together with you and delivers them to your door in Tampere and Pirkanmaa. We arrange a vehicle that suits the amount of goods and can add carrying help.',
    },
    sections: {
      fi: [
        {
          heading: 'Näin IKEA-kuljetus toimii',
          paragraphs: [
            'Kerro meille, mistä tuotteet noudetaan (myymälä tai noutopiste), toimitusosoite, toivottu päivä sekä tuotteiden määrä ja suurimmat paketit. Sovimme ajan, noudamme tuotteet ja kuljetamme ne perille. Jos tarvitset apua kantamisessa portaissa tai sisälle asuntoon, valitse palvelu, jossa on mukana muuttomies.',
            'Varmista ennen noutoa, että tilaus on maksettu ja noudettavissa, ja lähetä meille tilausnumero tai noutovahvistus, jos noudamme tuotteet ilman sinua.',
          ],
        },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'How IKEA delivery works',
          paragraphs: [
            'Tell us where to collect the items (store or pickup point), the delivery address, your preferred date, and the number and size of the largest packages. We agree a time, collect the items and drive them to you. If you need help carrying them up the stairs or into your home, choose a service that includes a mover.',
            'Before the pickup, make sure the order is paid and ready for collection. If we collect without you, send us the order number or pickup confirmation.',
          ],
        },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Voitteko noutaa IKEA-tilauksen ilman minua?', a: 'Kyllä, kun tilaus on maksettu ja noudettavissa. Lähetä meille tilausnumero tai noutovahvistus ja noutoon tarvittavat tiedot.' },
        { q: 'Mahtuuko isompi kalustekokonaisuus kerralla?', a: 'Yleensä kyllä. Valitsemme auton tavaramäärän mukaan. Kerro pakettien määrä ja suurimmat paketit pyynnössä.' },
        { q: 'Kantavatteko tuotteet sisälle?', a: 'Kyllä, kun valitset palvelun, jossa on mukana muuttomies. Kerro kerros ja onko talossa hissi.' },
        { q: 'Paljonko IKEA-kuljetus maksaa?', a: 'Pakettiauto ja kuljettaja maksaa 50 €/h ja 1 muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisvaraus on yksi tunti.' },
      ],
      en: [
        { q: 'Can you collect my IKEA order without me?', a: 'Yes, once the order is paid and ready for collection. Send us the order number or pickup confirmation and the details needed for the pickup.' },
        { q: 'Will a larger furniture set fit in one trip?', a: 'Usually yes. We choose the vehicle according to the amount of goods. Tell us the number of packages and the largest ones in your request.' },
        { q: 'Do you carry the items inside?', a: 'Yes, when you choose a service that includes a mover. Tell us the floor and whether there is a lift.' },
        { q: 'How much does IKEA delivery cost?', a: 'A van and driver costs €50/hour and one mover plus van €75/hour (Finnish VAT 25.5% included). The minimum booking is one hour.' },
      ],
    },
  },
  {
    path: '/tori-nouto-tampere',
    navLabel: { fi: 'Tori- ja Marketplace-nouto', en: 'Tori & Marketplace pickup' },
    title: {
      fi: 'Tori.fi- ja Marketplace-nouto Tampere | MoveX Logistics',
      en: 'Tori.fi & Facebook Marketplace Pickup in Tampere | MoveX',
    },
    description: {
      fi: 'Ostitko sohvan tai pesukoneen Tori.fi:stä tai Facebook Marketplacesta? Noudamme tavaran myyjältä ja tuomme sen kotiisi Tampereella ja Pirkanmaalla. 50 €/h sis. alv.',
      en: 'Bought a sofa or washing machine on Tori.fi or Facebook Marketplace? We collect it from the seller and deliver it to your home in Tampere and Pirkanmaa. €50/h incl. VAT.',
    },
    h1: { fi: 'Tori.fi- ja Marketplace-noudot Tampereella', en: 'Tori.fi and Marketplace pickups in Tampere' },
    intro: {
      fi: 'Löysitkö hyvän sohvan, sängyn, pöydän tai kodinkoneen Tori.fi:stä tai Facebook Marketplacesta, mutta kuljetus puuttuu? MoveX Logistics noutaa tavaran myyjältä ja toimittaa sen sinulle Tampereella ja Pirkanmaalla – myös samana päivänä, jos aikataulu sallii.',
      en: 'Found a great sofa, bed, table or appliance on Tori.fi or Facebook Marketplace but have no way to move it? MoveX Logistics collects the item from the seller and delivers it to you in Tampere and Pirkanmaa – even on the same day when the schedule allows.',
    },
    sections: {
      fi: [
        {
          heading: 'Näin nouto toimii',
          paragraphs: [
            'Sovi kauppa ja maksu myyjän kanssa ennen noutoa. Lähetä meille myyjän osoite, toimitusosoite, toivottu aika sekä kuvaus tai kuva tavarasta (koko, paino, kerros ja hissi molemmissa päissä). Sovimme ajan ja hoidamme noudon ja kuljetuksen.',
            'Painavat tavarat, kuten pesukoneet, jääkaapit ja isot sohvat, vaativat yleensä kaksi kantajaa. Valitse silloin 2 muuttomiestä + auto (100 €/h), tai 1 muuttomies + auto (75 €/h), jos autat itse kantamisessa.',
          ],
        },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'How the pickup works',
          paragraphs: [
            'Agree the purchase and payment with the seller before the pickup. Send us the seller’s address, the delivery address, your preferred time and a description or photo of the item (size, weight, floor and lift at both ends). We agree a time and take care of the pickup and delivery.',
            'Heavy items such as washing machines, fridges and large sofas usually need two people to carry. In that case, choose 2 movers + van (€100/h), or 1 mover + van (€75/h) if you help with the carrying.',
          ],
        },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Maksatteko tavaran myyjälle puolestani?', a: 'Emme. Sovi kauppa ja maksu suoraan myyjän kanssa ennen noutoa, niin nouto sujuu nopeasti.' },
        { q: 'Onnistuuko nouto samana päivänä?', a: 'Usein onnistuu, jos aikataulu sallii. Soita tai lähetä WhatsApp-viesti, niin kerromme vapaat ajat.' },
        { q: 'Tarvitsenko kantoapua?', a: 'Kevyisiin tavaroihin riittää 1 muuttomies + auto (75 €/h). Painavat tai isot tavarat, kuten pesukoneet ja sohvat, vaativat yleensä kaksi kantajaa – valitse silloin 2 muuttomiestä + auto (100 €/h), tai 1 muuttomies + auto, jos autat itse kantamisessa.' },
        { q: 'Paljonko nouto maksaa?', a: 'Pakettiauto ja kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisvaraus on yksi tunti.' },
      ],
      en: [
        { q: 'Do you pay the seller on my behalf?', a: 'No. Agree the purchase and payment directly with the seller before the pickup so it goes quickly.' },
        { q: 'Is same-day pickup possible?', a: 'Often, if the schedule allows. Call or send a WhatsApp message and we will tell you the available times.' },
        { q: 'Do I need carrying help?', a: 'For light items, 1 mover + van (€75/h) is enough. Heavy or bulky items such as washing machines and sofas usually need two people – choose 2 movers + van (€100/h), or 1 mover + van if you help with the carrying.' },
        { q: 'How much does a pickup cost?', a: 'Van and driver €50/hour, 1 mover + van €75/hour (Finnish VAT 25.5% included). The minimum booking is one hour.' },
      ],
    },
  },
  {
    path: '/kodinkonekuljetus-tampere',
    navLabel: { fi: 'Kodinkonekuljetus Tampere', en: 'Appliance transport Tampere' },
    title: {
      fi: 'Kodinkonekuljetus Tampere – pesukone, jääkaappi, liesi | MoveX',
      en: 'Appliance Transport Tampere – Washing Machines & Fridges | MoveX',
    },
    description: {
      fi: 'Kodinkoneiden kuljetus Tampereella ja Pirkanmaalla: pesukoneet, jääkaapit, pakastimet ja liedet. Kantoapu saatavilla. 1 muuttomies + auto 75 €/h sis. alv.',
      en: 'Appliance transport in Tampere and Pirkanmaa: washing machines, fridges, freezers and cookers. Carrying help available. 1 mover + van €75/h incl. VAT.',
    },
    h1: { fi: 'Kodinkonekuljetus Tampereella', en: 'Appliance transport in Tampere' },
    intro: {
      fi: 'Pesukone, jääkaappi, pakastin tai liesi on painava ja hankala kantaa. MoveX Logistics kuljettaa kodinkoneet kaupasta, Tori.fi-myyjältä tai vanhasta kodista uuteen osoitteeseen Tampereella ja Pirkanmaalla. Painaville laitteille suosittelemme palvelua, jossa on mukana muuttomies.',
      en: 'A washing machine, fridge, freezer or cooker is heavy and awkward to carry. MoveX Logistics transports appliances from a store, a Tori.fi seller or your old home to the new address in Tampere and Pirkanmaa. For heavy appliances we recommend a service that includes a mover.',
    },
    sections: {
      fi: [
        {
          heading: 'Näin valmistaudut kodinkoneen kuljetukseen',
          paragraphs: [
            'Irrota laite vesi- ja sähköliitännöistä ennen noutoa. Pesukoneeseen kannattaa asentaa kuljetuslukitus, jos se on tallessa. Sulata ja kuivaa jääkaappi tai pakastin edellisenä päivänä.',
            'Kerro tarjouspyynnössä laitteen tyyppi, kerrokset ja onko molemmissa päissä hissi. Painaviin laitteisiin tarvitaan yleensä kaksi kantajaa: valitse 2 muuttomiestä + auto (100 €/h), tai 1 muuttomies + auto (75 €/h), jos autat itse kantamisessa.',
          ],
        },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'How to prepare an appliance for transport',
          paragraphs: [
            'Disconnect the appliance from water and power before the pickup. If you still have the washing machine’s transport bolts, fit them. Defrost and dry a fridge or freezer the day before.',
            'In your quote request, tell us the type of appliance, the floors and whether there is a lift at both ends. Heavy appliances usually need two people: choose 2 movers + van (€100/h), or 1 mover + van (€75/h) if you help with the carrying.',
          ],
        },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Kuljetatteko pesukoneen tai jääkaapin Tori.fi-myyjältä?', a: 'Kyllä. Sovi kauppa ja maksu myyjän kanssa, ja lähetä meille nouto- ja toimitusosoite sekä kerrokset.' },
        { q: 'Tarvitaanko kaksi kantajaa?', a: 'Yleensä kyllä, sillä pesukoneet, jääkaapit ja pakastimet ovat painavia. Suosittelemme palvelua 2 muuttomiestä + auto (100 €/h). Jos autat itse kantamisessa, 1 muuttomies + auto (75 €/h) riittää.' },
        { q: 'Mitä minun pitää tehdä ennen noutoa?', a: 'Irrota laite liitännöistä, sulata jääkaappi tai pakastin ja varmista, että kulkureitti on vapaa.' },
        { q: 'Paljonko kodinkonekuljetus maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisvaraus on yksi tunti.' },
      ],
      en: [
        { q: 'Can you collect a washing machine or fridge from a Tori.fi seller?', a: 'Yes. Agree the purchase and payment with the seller, then send us the pickup and delivery addresses and the floors.' },
        { q: 'Are two people needed?', a: 'Usually yes, because washing machines, fridges and freezers are heavy. We recommend 2 movers + van (€100/hour). If you help with the carrying, 1 mover + van (€75/hour) is enough.' },
        { q: 'What should I do before the pickup?', a: 'Disconnect the appliance, defrost a fridge or freezer and make sure the route out is clear.' },
        { q: 'How much does appliance transport cost?', a: 'Van + driver €50/hour, 1 mover + van €75/hour (Finnish VAT 25.5% included). The minimum booking is one hour.' },
      ],
    },
  },
  {
    path: '/opiskelijamuutto-tampere',
    navLabel: { fi: 'Opiskelijamuutto Tampere', en: 'Student move Tampere' },
    title: {
      fi: 'Opiskelijamuutto Tampere – edullinen muuttoapu | MoveX Logistics',
      en: 'Student Move in Tampere – Affordable Moving Help | MoveX',
    },
    description: {
      fi: 'Opiskelijamuutto Tampereella: yksiö, soluhuone tai muutama huonekalu. Pakettiauto + kuljettaja 50 €/h sis. alv, kantoapu saatavilla. Pyydä tarjous.',
      en: 'Student moves in Tampere: studio, shared flat room or a few pieces of furniture. Van + driver €50/h incl. VAT, carrying help available. Request a quote.',
    },
    h1: { fi: 'Opiskelijamuutto Tampereella', en: 'Student moves in Tampere' },
    intro: {
      fi: 'Muutatko opiskelija-asuntoon, solusta yksiöön tai pois Tampereelta? MoveX Logistics hoitaa pienet opiskelijamuutot nopeasti ja selkein hinnoin. Valitse pelkkä pakettiauto ja kuljettaja, jos kannat itse, tai lisää muuttomies, jos haluat apua kantamiseen.',
      en: 'Moving into student housing, from a shared flat to a studio, or away from Tampere? MoveX Logistics handles small student moves quickly with clear prices. Choose a van and driver if you carry yourself, or add a mover if you want help carrying.',
    },
    sections: {
      fi: [
        {
          heading: 'Vinkit edulliseen opiskelijamuuttoon',
          paragraphs: [
            'Pakkaa kaikki pienet tavarat laatikoihin ja kasseihin ennen kuin auto saapuu, ja pura isot huonekalut valmiiksi, jos mahdollista. Kun tavarat ovat valmiina oven lähellä, muutto on nopea ja tunnit pysyvät vähissä.',
            'Suositut muuttopäivät ovat kuun lopussa ja elokuussa lukukauden alussa. Varaa aika hyvissä ajoin, niin saat sopivan päivän.',
          ],
        },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'Tips for an affordable student move',
          paragraphs: [
            'Pack all small items into boxes and bags before the van arrives, and take large furniture apart in advance if you can. When everything is ready near the door, the move is quick and the hours stay low.',
            'Popular moving days are at the end of the month and in August at the start of term. Book early to get a suitable day.',
          ],
        },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Mikä on edullisin vaihtoehto opiskelijamuuttoon?', a: 'Jos jaksat kantaa itse tai sinulla on kavereita apuna, pakettiauto + kuljettaja 50 €/h on edullisin vaihtoehto.' },
        { q: 'Mahtuuko yksiön tavarat yhdellä kertaa?', a: 'Yleensä kyllä. Valitsemme auton tavaramäärän mukaan, joten kerro pyynnössä isot huonekalut ja laatikoiden määrä.' },
        { q: 'Voinko muuttaa viikonloppuna?', a: 'Palvelemme joka päivä klo 7–22. Varaa aika etukäteen, varsinkin kuun lopussa.' },
        { q: 'Paljonko opiskelijamuutto maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h ja 1 muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisvaraus on yksi tunti.' },
      ],
      en: [
        { q: 'What is the most affordable option for a student move?', a: 'If you can carry yourself or have friends helping, van + driver at €50/hour is the most affordable option.' },
        { q: 'Will a studio’s belongings fit in one trip?', a: 'Usually yes. We choose the vehicle according to the amount of goods, so tell us the large furniture and number of boxes in your request.' },
        { q: 'Can I move at the weekend?', a: 'We serve every day from 7:00 to 22:00. Book in advance, especially at the end of the month.' },
        { q: 'How much does a student move cost?', a: 'Van + driver €50/hour and 1 mover + van €75/hour (Finnish VAT 25.5% included). The minimum booking is one hour.' },
      ],
    },
  },
  {
    path: '/kaatopaikkakuljetus-tampere',
    navLabel: { fi: 'Kaatopaikkakuljetus Tampere', en: 'Junk removal Tampere' },
    title: {
      fi: 'Kaatopaikkakuljetus Tampere – huonekalujen poisvienti | MoveX',
      en: 'Junk Removal in Tampere – Old Furniture Taken Away | MoveX',
    },
    description: {
      fi: 'Viemme vanhat sohvat, tuolit, patjat ja muut tavarat jäteasemalle Tampereella ja Pirkanmaalla. Tuntihinta alkaen 50 €/h tai kiinteä hinta tarjouksella.',
      en: 'We take old sofas, chairs, mattresses and other items to the waste station in Tampere and Pirkanmaa. Hourly from €50/h or a fixed price by quote.',
    },
    h1: { fi: 'Kaatopaikkakuljetus Tampereella', en: 'Junk removal in Tampere' },
    intro: {
      fi: 'Onko kotona vanha sohva, tuoleja, patja tai muuta tavaraa, joka pitää viedä pois? MoveX Logistics hakee tavarat ja vie ne jäteasemalle Tampereella ja Pirkanmaalla. Voit valita, maksatko tuntihinnan vai pyydätkö kiinteän hinnan etukäteen.',
      en: 'Have an old sofa, chairs, a mattress or other items that need to go? MoveX Logistics collects them and takes them to the waste station in Tampere and Pirkanmaa. You can choose to pay by the hour or ask for a fixed price in advance.',
    },
    sections: {
      fi: [
        {
          heading: 'Kaksi tapaa hinnoitella',
          paragraphs: [
            'Tuntihinta: maksat työhön kuluneesta ajasta hinnaston mukaan.',
            'Kiinteä hinta: kerro meille noutopaikka, mitä viedään (esimerkiksi sohva ja neljä tuolia), kerros ja onko talossa hissi. Laskemme matkan ja työn ja lähetämme sinulle tarjouksen ennen työn aloittamista.',
            'Mahdolliset jäteaseman vastaanottomaksut sovitaan tarjouksessa.',
          ],
        },
        { heading: 'Tuntihinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'Two ways to price the job',
          paragraphs: [
            'Hourly rate: you pay for the time the job takes, according to the price list.',
            'Fixed price: tell us the pickup address, what needs to go (for example a sofa and four chairs), the floor and whether there is a lift. We work out the distance and the work and send you a quote before the job starts.',
            'Any waste station reception fees are agreed in the quote.',
          ],
        },
        { heading: 'Hourly prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Voinko saada kiinteän hinnan?', a: 'Kyllä. Kerro noutopaikka, tavarat, kerros ja hissi, niin lähetämme tarjouksen ennen työn aloittamista.' },
        { q: 'Mitä tavaroita viette?', a: 'Esimerkiksi sohvat, tuolit, pöydät, sängyt, patjat ja muut huonekalut. Kerro tavarat tarjouspyynnössä.' },
        { q: 'Kannatteko tavarat ulos asunnosta?', a: 'Kyllä, kun valitset palvelun, jossa on mukana muuttomies. Kerro kerros ja onko talossa hissi.' },
        { q: 'Paljonko kaatopaikkakuljetus maksaa tuntihinnalla?', a: 'Pakettiauto + kuljettaja 50 €/h ja 1 muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisvaraus on yksi tunti.' },
      ],
      en: [
        { q: 'Can I get a fixed price?', a: 'Yes. Tell us the pickup address, the items, the floor and whether there is a lift, and we send a quote before the job starts.' },
        { q: 'What items do you take?', a: 'For example sofas, chairs, tables, beds, mattresses and other furniture. List the items in your quote request.' },
        { q: 'Do you carry the items out of the flat?', a: 'Yes, when you choose a service that includes a mover. Tell us the floor and whether there is a lift.' },
        { q: 'How much does junk removal cost by the hour?', a: 'Van + driver €50/hour and 1 mover + van €75/hour (Finnish VAT 25.5% included). The minimum booking is one hour.' },
      ],
    },
  },
  {
    path: '/edullinen-muuttopalvelu-tampere',
    navLabel: { fi: 'Edullinen muutto Tampere', en: 'Cheap movers Tampere' },
    title: {
      fi: 'Edullinen muuttopalvelu Tampere – halpa muutto 50 €/h | MoveX',
      en: 'Cheap Movers in Tampere – Affordable Moving from €50/h | MoveX',
    },
    description: {
      fi: 'Etsitkö edullista tai halpaa muuttofirmaa Tampereelta? MoveX: pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h (sis. alv). Selkeät hinnat, kiinteä tarjous pyynnöstä.',
      en: 'Looking for cheap, affordable movers in Tampere? MoveX: van + driver €50/h, mover + van €75/h incl. VAT. Clear prices online and fixed quotes on request.',
    },
    h1: { fi: 'Edullinen muuttopalvelu Tampereella', en: 'Cheap and affordable movers in Tampere' },
    intro: {
      fi: 'Halpa muutto ei tarkoita huonoa palvelua. MoveX Logistics on pieni tamperelainen muuttofirma, joten kulut pysyvät pieninä ja hinnat ovat näkyvillä etukäteen. Maksat vain siitä avusta, jota tarvitset: pelkästä autosta ja kuljettajasta tai 1–3 muuttomiehestä.',
      en: 'A cheap move does not have to mean poor service. MoveX Logistics is a small Tampere-based moving company, so our costs stay low and our prices are shown up front. You only pay for the help you need: a van and driver, or 1–3 movers.',
    },
    sections: {
      fi: [
        {
          heading: 'Miksi MoveX on edullinen muuttofirma?',
          paragraphs: [
            'Hinnat ovat netissä, eikä tarjousta tarvitse odottaa päiviä. Vähimmäisveloitus on yksi tunti, ja sen jälkeen laskutus jatkuu 30 minuutin jaksoissa, joten et maksa turhasta ajasta.',
            'Jos sinulla on omat kantoapulaiset, valitse pakettiauto ja kuljettaja 50 €/h. Se on usein halvin tapa muuttaa Tampereella ilman oman vuokra-auton hakemista ja palauttamista.',
            'Haluatko tietää kokonaishinnan etukäteen? Kerro osoitteet, kerrokset, hissi ja tavaroiden määrä, niin lähetämme kiinteän tarjouksen.',
          ],
        },
        { heading: 'Muuttopalvelun hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        {
          heading: 'Vinkit halvempaan muuttoon',
          paragraphs: [
            'Pakkaa tavarat valmiiksi laatikoihin ja pura isot huonekalut etukäteen. Varaa hissi, jos taloyhtiössä on varausjärjestelmä. Arkipäivät ja kuukauden puolivälit ovat usein joustavampia kuin kuun viimeiset päivät.',
          ],
        },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'Why MoveX is an affordable moving company',
          paragraphs: [
            'Our prices are online, so you do not have to wait days for a quote. The minimum charge is one hour, and after that billing continues in 30-minute steps, so you do not pay for idle time.',
            'If you have your own helpers to carry, choose a van and driver for €50/h. It is often the cheapest way to move in Tampere without collecting and returning a rental van yourself.',
            'Want to know the total price in advance? Tell us the addresses, floors, lift and amount of belongings, and we send you a fixed quote.',
          ],
        },
        { heading: 'Moving prices', paragraphs: [...prices.en, priceNote.en] },
        {
          heading: 'Tips for a cheaper move',
          paragraphs: [
            'Pack everything into boxes and take large furniture apart in advance. Book the lift if your building has a booking system. Weekdays and the middle of the month are often more flexible than the last days of the month.',
          ],
        },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Mikä on halvin tapa muuttaa Tampereella?', a: 'Usein pakettiauto ja kuljettaja 50 €/h, kun kantoapu on omasta takaa. Jos tarvitset kantoapua, muuttomies + auto maksaa 75 €/h (sis. alv 25,5 %).' },
        { q: 'Paljonko yksiön muutto maksaa?', a: 'Hinta riippuu matkasta, kerroksista ja tavaroiden määrästä. Pyydä kiinteä tarjous, niin tiedät hinnan etukäteen.' },
        { q: 'Onko hinnoissa piilokuluja?', a: 'Tuntihinnat sisältävät alv:n. Kerromme mahdolliset lisäkulut, kuten jäteaseman maksut tai pidemmät ajomatkat, ennen työn aloittamista.' },
        { q: 'Saako edullisen muuton myös viikonloppuna?', a: 'Kyllä. Palvelemme joka päivä klo 7–22 samoilla tuntihinnoilla.' },
      ],
      en: [
        { q: 'What is the cheapest way to move in Tampere?', a: 'Often a van and driver for €50/h when you have your own helpers to carry. If you need carrying help, a mover + van costs €75/h (Finnish VAT 25.5% included).' },
        { q: 'How much does a studio move cost?', a: 'The price depends on distance, floors and the amount of belongings. Ask for a fixed quote to know the price in advance.' },
        { q: 'Are there hidden costs?', a: 'Hourly prices include VAT. We tell you about any extra costs, such as waste station fees or longer drives, before the job starts.' },
        { q: 'Can I get an affordable move at the weekend?', a: 'Yes. We work every day from 7:00 to 22:00 at the same hourly prices.' },
      ],
    },
  },
  {
    path: '/edullinen-kuljetus-tampere',
    navLabel: { fi: 'Edullinen kuljetus Tampere', en: 'Cheap transport Tampere' },
    title: {
      fi: 'Edullinen kuljetus Tampere – halpa kuljetus alk. 50 €/h | MoveX',
      en: 'Cheap Transport & Delivery in Tampere from €50/h | MoveX',
    },
    description: {
      fi: 'Halpa ja nopea kuljetus Tampereella: huonekalut, kodinkoneet, IKEA-, Tori.fi- ja Marketplace-noudot. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous WhatsAppilla.',
      en: 'Cheap and quick transport in Tampere: furniture, appliances, IKEA, Tori.fi and Marketplace pickups. Van + driver €50/h incl. VAT. Ask for a quote on WhatsApp.',
    },
    h1: { fi: 'Edullinen kuljetuspalvelu Tampereella', en: 'Cheap transport service in Tampere' },
    intro: {
      fi: 'Tarvitsetko halvan kuljetuksen sohvalle, pesukoneelle tai Tori.fi-löydölle? MoveX Logistics hakee ja toimittaa tavarat Tampereella ja lähikunnissa pakettiautolla. Hinta on selvillä etukäteen, ja palvelemme joka päivä klo 7–22, myös iltaisin ja viikonloppuisin.',
      en: 'Need a cheap delivery for a sofa, washing machine or a Tori.fi find? MoveX Logistics collects and delivers in Tampere and nearby towns by van. The price is clear in advance, and we work every day from 7:00 to 22:00, including evenings and weekends.',
    },
    sections: {
      fi: [
        {
          heading: 'Mitä kuljetamme edullisesti?',
          paragraphs: [
            'Huonekalut, kodinkoneet, IKEA-ostokset, Tori.fi- ja Facebook Marketplace -noudot, myymälänoudot ja vanhojen tavaroiden viennit jäteasemalle. Kerro mitä kuljetetaan, mistä ja minne, niin kerromme hinnan heti.',
          ],
        },
        { heading: 'Kuljetuksen hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        {
          heading: 'What we transport at a low price',
          paragraphs: [
            'Furniture, appliances, IKEA purchases, Tori.fi and Facebook Marketplace pickups, store pickups and trips to the waste station. Tell us what needs moving, from where and to where, and we tell you the price straight away.',
          ],
        },
        { heading: 'Transport prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko halpa kuljetus maksaa Tampereella?', a: 'Pakettiauto + kuljettaja 50 €/h ja muuttomies + auto 75 €/h (sis. alv 25,5 %). Vähimmäisveloitus on yksi tunti.' },
        { q: 'Voinko saada kiinteän hinnan?', a: 'Kyllä. Kerro nouto- ja toimitusosoite, tavarat, kerrokset ja hissi, niin lähetämme hinnan ennen kuljetusta.' },
        { q: 'Milloin kuljetus onnistuu?', a: 'Palvelemme joka päivä klo 7–22. Kerro toivottu päivä, niin kerromme vapaat ajat.' },
      ],
      en: [
        { q: 'How much does cheap transport cost in Tampere?', a: 'Van + driver €50/h and mover + van €75/h (Finnish VAT 25.5% included). The minimum charge is one hour.' },
        { q: 'Can I get a fixed price?', a: 'Yes. Tell us the pickup and delivery addresses, the items, floors and lift, and we send the price before the job.' },
        { q: 'When can you do it?', a: 'We work every day from 7:00 to 22:00. Tell us your preferred day and we tell you the free times.' },
      ],
    },
  },
  {
    path: '/muutto-nokia',
    areas: ['Nokia'],
    area: true,
    navLabel: { fi: 'Muutto Nokia', en: 'Moving Nokia' },
    title: { fi: 'Muutto Nokia – muuttofirma ja kuljetukset Nokialla | MoveX', en: 'Moving in Nokia – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Nokialla. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Nokia, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Nokialla', en: 'Moving and transport in Nokia' },
    intro: { fi: "Muutto Nokialla tai Nokian ja Tampereen välillä: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Autamme niin keskustan kerrostaloissa kuin Harjuniityn, Linnavuoren ja Siuron pientaloissa.", en: "Moving in Nokia, or between Nokia and Tampere: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We help in the apartment blocks of the centre and in the houses of Harjuniitty, Linnavuori and Siuro." },
    sections: {
      fi: [
        { heading: "Muutto Nokian ja Tampereen välillä", paragraphs: [
          "Moni nokialaismuutto kulkee Tampereelle tai Tampereelta Nokialle valtatietä 12 pitkin. Matka on lyhyt, joten suurin osa ajasta kuluu kantamiseen. Siksi muuttomiesten määrä vaikuttaa kestoon enemmän kuin kilometrit.",
          "Jos sinulla on omia kantajia, pelkkä pakettiauto ja kuljettaja riittää usein. Kerrostalosta toiseen muuttaessa kaksi muuttomiestä on yleensä sujuvin valinta.",
        ] },
        { heading: "Kerrostalosta tai pientalosta", paragraphs: [
          "Keskustan kerrostaloissa kysymme kerroksen, hissin ja sen, pääseekö auto ulko-oven lähelle. Pientaloissa mukaan lähtee usein myös varaston, autotallin ja pihan tavaroita. Mainitse ne pyynnössä, jotta varaamme oikean määrän tilaa ja aikaa.",
        ] },
        { heading: "Yksittäiset huonekalut ja noudot", paragraphs: [
          "Haemme myös yhden sohvan, sängyn tai pesukoneen Nokialta tai tuomme sen Nokialle. Tori.fi-noutoon tarvitsemme myyjän osoitteen, sovitun ajan ja kuvan tavarasta.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "Moving between Nokia and Tampere", paragraphs: [
          "Many Nokia moves go to or from Tampere along highway 12. The drive is short, so most of the time goes into carrying. That is why the number of movers affects the duration more than the kilometres do.",
          "If you have your own helpers, a van and driver is often enough. From one apartment block to another, two movers is usually the smoothest choice.",
        ] },
        { heading: "From a flat or a house", paragraphs: [
          "For flats in the centre we ask about the floor, the lift and whether the van can stop near the door. House moves often include things from the storage room, garage and yard. Mention them in your request so we reserve enough space and time.",
        ] },
        { heading: "Single items and pickups", paragraphs: [
          "We also collect a single sofa, bed or washing machine from Nokia or bring one to Nokia. For a Tori.fi pickup we need the seller’s address, the agreed time and a photo of the item.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Paljonko muutto Nokialta Tampereelle maksaa?", a: "Tuntihinta on 50–125 €/h sen mukaan, montako muuttomiestä tarvitset (sis. alv 25,5 %). Laskutus alkaa noutopaikalta ja päättyy, kun purku on valmis. Halutessasi saat kiinteän hinnan." },
        { q: "Haetteko tavaroita myös Siurosta ja Linnavuoresta?", a: "Kyllä. Kerro osoite ja tavarat, niin vahvistamme ajan ja hinnan." },
      ],
      en: [
        { q: "How much does a move from Nokia to Tampere cost?", a: "The hourly rate is €50–125 depending on how many movers you need (Finnish VAT 25.5% included). Billing starts at the pickup address and ends when unloading is done. You can also ask for a fixed price." },
        { q: "Do you also collect from Siuro and Linnavuori?", a: "Yes. Send us the address and the items and we confirm the time and price." },
      ],
    },
  },
  {
    path: '/muutto-ylojarvi',
    areas: ['Ylöjärvi'],
    area: true,
    navLabel: { fi: 'Muutto Ylöjärvi', en: 'Moving Ylöjärvi' },
    title: { fi: 'Muutto Ylöjärvi – muuttofirma ja kuljetukset Ylöjärvellä | MoveX', en: 'Moving in Ylöjärvi – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Ylöjärvellä. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Ylöjärvi, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Ylöjärvellä', en: 'Moving and transport in Ylöjärvi' },
    intro: { fi: "Muutto Ylöjärvellä: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Ajamme Soppeenmäkeen, Siivikkalaan, Vuorentaustaan ja Metsäkylään sekä kauemmas Viljakkalaan ja Kuruun.", en: "Moving in Ylöjärvi: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We drive to Soppeenmäki, Siivikkala, Vuorentausta and Metsäkylä, and further out to Viljakkala and Kuru." },
    sections: {
      fi: [
        { heading: "Omakotitalon muutto Ylöjärvellä", paragraphs: [
          "Ylöjärvellä muutetaan paljon omakoti- ja rivitaloihin. Talomuutossa tavaraa kertyy myös varastosta, autotallista ja terassilta, joten käy ne läpi ennen pyynnön lähettämistä. Näin tiedämme, riittääkö yksi kuorma vai tarvitaanko kaksi.",
          "Talvella auraa ja hiekoita kulkureitti autolta ovelle ennen tuloamme. Se nopeuttaa kantamista ja pitää työn turvallisena.",
        ] },
        { heading: "Viljakkala ja Kuru", paragraphs: [
          "Ylöjärvi on laaja: Kuruun ja Viljakkalaan ajetaan selvästi pidempään kuin keskustaan. Näihin osoitteisiin kannattaa pyytää kiinteä hinta, jolloin ajo on jo mukana.",
        ] },
        { heading: "Pienet kuljetukset", paragraphs: [
          "Tarvitsetko kyydin yhdelle isolle tavaralle? Pakettiauto ja kuljettaja sopii sohvan, ruokapöydän tai pakastimen kuljetukseen, kun kantamiseen löytyy apua. Muussa tapauksessa valitse muuttomies mukaan.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "Moving house in Ylöjärvi", paragraphs: [
          "Many people in Ylöjärvi move into detached and terraced houses. A house move also includes things from the storage room, garage and terrace, so check those before sending your request. Then we know whether one load is enough or two are needed.",
          "In winter, clear and grit the path from the van to the door before we arrive. It speeds up the carrying and keeps the work safe.",
        ] },
        { heading: "Viljakkala and Kuru", paragraphs: [
          "Ylöjärvi covers a large area, and the drive to Kuru and Viljakkala is much longer than to the centre. For these addresses we suggest a fixed price that already includes the driving.",
        ] },
        { heading: "Small transports", paragraphs: [
          "Need a ride for one large item? A van and driver suits a sofa, dining table or freezer when you have help with carrying. Otherwise choose a mover as well.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Tuletteko Kuruun tai Viljakkalaan?", a: "Kyllä. Pidemmän ajomatkan vuoksi suosittelemme kiinteää hintaa. Lähetä osoitteet ja tavaraluettelo." },
        { q: "Montako muuttomiestä omakotitalon muuttoon tarvitaan?", a: "Usein kaksi tai kolme. Kerro talon koko ja suurimmat tavarat, niin suosittelemme sopivaa määrää." },
      ],
      en: [
        { q: "Do you come to Kuru or Viljakkala?", a: "Yes. Because of the longer drive we recommend a fixed price. Send us the addresses and a list of items." },
        { q: "How many movers does a house move need?", a: "Often two or three. Tell us the size of the house and the largest items and we suggest a suitable number." },
      ],
    },
  },
  {
    path: '/muutto-pirkkala',
    areas: ['Pirkkala'],
    area: true,
    navLabel: { fi: 'Muutto Pirkkala', en: 'Moving Pirkkala' },
    title: { fi: 'Muutto Pirkkala – muuttofirma ja kuljetukset Pirkkalassa | MoveX', en: 'Moving in Pirkkala – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Pirkkalassa. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Pirkkala, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Pirkkalassa', en: 'Moving and transport in Pirkkala' },
    intro: { fi: "Muutto Pirkkalassa: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Palvelemme Naistenmatkalla, Suupalla, Toiviossa, Nuolialassa ja Loukonlahdessa sekä Partolan liikealueella.", en: "Moving in Pirkkala: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We work in Naistenmatka, Suuppa, Toivio, Nuoliala and Loukonlahti, and in the Partola shopping area." },
    sections: {
      fi: [
        { heading: "Kerrostalot ja rivitalot Pirkkalassa", paragraphs: [
          "Suupan ja Naistenmatkan kerrostaloissa muuton kesto riippuu eniten kerroksesta ja hissistä. Mittaa suurin huonekalu ja hissin ovi etukäteen: jos sohva ei mahdu hissiin, varaamme aikaa portaisiin.",
          "Rivitalossa tärkeintä on, kuinka lähelle ovea auto pääsee. Kerro pyynnössä, jos pihaan ei saa ajaa.",
        ] },
        { heading: "Myymälänoudot Partolasta", paragraphs: [
          "Ostitko huonekalun tai kodinkoneen, joka ei mahdu omaan autoon? Haemme sen myymälästä ja tuomme kotiin. Lähetä tilausnumero, noutoaika ja paketin mitat.",
        ] },
        { heading: "Muutto Pirkkalan ja Tampereen välillä", paragraphs: [
          "Matka Tampereen eteläosiin on lyhyt, joten pieni muutto ehtii usein valmiiksi saman aamupäivän aikana. Kuun vaihteessa kysyntä on suurinta: varaa silloin aika ajoissa tai valitse arkipäivä.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "Flats and terraced houses in Pirkkala", paragraphs: [
          "In the apartment blocks of Suuppa and Naistenmatka the duration depends mostly on the floor and the lift. Measure your largest piece of furniture and the lift door beforehand: if the sofa does not fit in the lift, we allow time for the stairs.",
          "For a terraced house, what matters most is how close to the door the van can get. Tell us if driving into the yard is not allowed.",
        ] },
        { heading: "Store pickups from Partola", paragraphs: [
          "Bought furniture or an appliance that does not fit in your car? We collect it from the store and bring it home. Send the order number, pickup time and package measurements.",
        ] },
        { heading: "Moving between Pirkkala and Tampere", paragraphs: [
          "The southern parts of Tampere are close, so a small move is often finished within one morning. Demand is highest around the turn of the month: book early or choose a weekday.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Haetteko huonekalun myymälästä Partolasta?", a: "Kyllä. Tarvitsemme tilausnumeron, noutoajan ja toimitusosoitteen. Kerro myös, tarvitaanko kantoapua." },
        { q: "Voiko pienen muuton tilata lyhyellä varoitusajalla?", a: "Usein kyllä, jos auto on vapaana. Kysy WhatsAppilla tai soita." },
      ],
      en: [
        { q: "Do you collect furniture from stores in Partola?", a: "Yes. We need the order number, the pickup time and the delivery address. Tell us too if you need help with carrying." },
        { q: "Can I book a small move at short notice?", a: "Often yes, if the van is free. Ask on WhatsApp or call us." },
      ],
    },
  },
  {
    path: '/muutto-lempaala',
    areas: ['Lempäälä'],
    area: true,
    navLabel: { fi: 'Muutto Lempäälä', en: 'Moving Lempäälä' },
    title: { fi: 'Muutto Lempäälä – muuttofirma ja kuljetukset Lempäälässä | MoveX', en: 'Moving in Lempäälä – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Lempäälässä. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Lempäälä, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Lempäälässä', en: 'Moving and transport in Lempäälä' },
    intro: { fi: "Muutto Lempäälässä: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Palvelemme keskustassa, Sääksjärvellä, Kuljussa, Moisiossa ja Hakkarissa.", en: "Moving in Lempäälä: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We work in the centre, Sääksjärvi, Kulju, Moisio and Hakkari." },
    sections: {
      fi: [
        { heading: "Lempäälä valtatie 3:n varrella", paragraphs: [
          "Lempäälä sijaitsee Tampereen ja Helsingin välisen valtatie 3:n varrella. Siksi se sopii hyvin sekä lyhyisiin Tampereen-muuttoihin että pidempiin muuttoihin etelään.",
          "Jos olet muuttamassa Lempäälästä pääkaupunkiseudulle, kerro myös vaihtoehtoiset päivät. Joustava päivä voi auttaa löytämään edullisemman hinnan.",
        ] },
        { heading: "Sääksjärvi, Kulju ja Moisio", paragraphs: [
          "Sääksjärvi on aivan Tampereen rajalla, joten ajoaika jää lyhyeksi. Uusilla pientaloalueilla piha voi olla vielä kesken. Kerro, mihin auton voi pysäköidä ja onko kulkureitti kantava.",
        ] },
        { heading: "Huonekalut ja ostokset Ideaparkista", paragraphs: [
          "Kuljetamme myös Ideaparkista ostetut huonekalut ja muut isot tavarat kotiin. Sovi noutoaika myymälän kanssa ja lähetä meille tilausnumero sekä paketin koko.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "Lempäälä along highway 3", paragraphs: [
          "Lempäälä lies on highway 3 between Tampere and Helsinki. That makes it convenient both for short moves to Tampere and for longer moves south.",
          "If you are moving from Lempäälä to the Helsinki region, tell us your alternative dates too. A flexible date can help us find a lower price.",
        ] },
        { heading: "Sääksjärvi, Kulju and Moisio", paragraphs: [
          "Sääksjärvi is right on the Tampere border, so the driving time stays short. In new housing areas the yard may still be unfinished. Tell us where the van can park and whether the path is firm enough.",
        ] },
        { heading: "Furniture and purchases from Ideapark", paragraphs: [
          "We also bring home furniture and other large items bought at Ideapark. Agree the pickup time with the store and send us the order number and package size.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Teettekö muuttoja Lempäälästä Helsinkiin?", a: "Kyllä, kiinteällä hinnalla. Lähetä osoitteet, päivä, asunnon koko sekä kerrokset ja hissit." },
        { q: "Koskeeko tuntihinta myös Sääksjärveä ja Kuljua?", a: "Kyllä. Tuntihinta on voimassa koko Lempäälässä paikallisissa muutoissa." },
      ],
      en: [
        { q: "Do you move people from Lempäälä to Helsinki?", a: "Yes, at a fixed price. Send the addresses, the date, the size of the home, and the floors and lifts." },
        { q: "Does the hourly rate also apply in Sääksjärvi and Kulju?", a: "Yes. The hourly rate applies to local moves throughout Lempäälä." },
      ],
    },
  },
  {
    path: '/muutto-kangasala',
    areas: ['Kangasala'],
    area: true,
    navLabel: { fi: 'Muutto Kangasala', en: 'Moving Kangasala' },
    title: { fi: 'Muutto Kangasala – muuttofirma ja kuljetukset Kangasalla | MoveX', en: 'Moving in Kangasala – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Kangasalla. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Kangasala, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Kangasalla', en: 'Moving and transport in Kangasala' },
    intro: { fi: "Muutto Kangasalla: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Palvelemme Suoramalla, Vatialassa, Lentolassa, Pikkolassa ja Ruutanassa sekä Sahalahdella ja Kuhmalahdella.", en: "Moving in Kangasala: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We work in Suorama, Vatiala, Lentola, Pikkola and Ruutana, and in Sahalahti and Kuhmalahti." },
    sections: {
      fi: [
        { heading: "Vatialasta Kuhmalahdelle – etäisyydet vaihtelevat", paragraphs: [
          "Vatiala ja Suorama ovat lähellä Tampereen rajaa, kun taas Sahalahdelle ja Kuhmalahdelle ajetaan pidempään. Lähialueella tuntihinta on yleensä selkein. Kauempana sijaitseviin osoitteisiin kannattaa pyytää kiinteä hinta.",
        ] },
        { heading: "Mökkikuljetukset ja kesäkalusteet", paragraphs: [
          "Viemme huonekaluja ja kodinkoneita myös mökille. Tarkista etukäteen, että pakettiauto mahtuu mökkitielle ja pääsee kääntymään. Lähetä karttalinkki, jos osoite ei löydy navigaattorista.",
        ] },
        { heading: "Muutto pienempään kotiin", paragraphs: [
          "Kun omakotitalosta muutetaan kerrostaloon, kaikki ei mahdu uuteen kotiin. Merkitse mukaan lähtevät tavarat esimerkiksi teipillä ennen muuttopäivää. Samalla kerralla voimme viedä osan tavaroista sukulaiselle tai varastoon.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "From Vatiala to Kuhmalahti – distances vary", paragraphs: [
          "Vatiala and Suorama are close to the Tampere border, while Sahalahti and Kuhmalahti are a longer drive. Nearby, the hourly rate is usually the clearest choice. For addresses further out, ask for a fixed price.",
        ] },
        { heading: "Summer cottage transports", paragraphs: [
          "We also take furniture and appliances to summer cottages. Check beforehand that a van fits on the cottage road and can turn around. Send a map link if the address does not show up in navigation.",
        ] },
        { heading: "Moving to a smaller home", paragraphs: [
          "When you move from a house to a flat, not everything fits. Mark the things that are coming along, for example with tape, before the moving day. On the same trip we can take some items to a relative or to storage.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Kuljetatteko huonekaluja mökille Kangasalle?", a: "Kyllä. Kerro tien kunto, viimeinen ajettava kohta ja kantomatka rantaan tai ovelle." },
        { q: "Voiko samassa muutossa olla kaksi purkupaikkaa?", a: "Kyllä. Ilmoita molemmat osoitteet pyynnössä, niin huomioimme ne ajassa ja hinnassa." },
      ],
      en: [
        { q: "Do you deliver furniture to cottages in Kangasala?", a: "Yes. Tell us the condition of the road, the last point we can drive to and the carrying distance." },
        { q: "Can one move have two delivery addresses?", a: "Yes. Give both addresses in your request and we include them in the time and price." },
      ],
    },
  },
  {
    path: '/muutto-hervanta',
    areas: ['Hervanta, Tampere'],
    area: true,
    navLabel: { fi: 'Muutto Hervanta', en: 'Moving Hervanta' },
    title: { fi: 'Muutto Hervanta – muuttofirma ja kuljetukset Hervannassa | MoveX', en: 'Moving in Hervanta – Movers & Transport | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Hervannassa. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.', en: 'Moves, furniture transport and IKEA and Tori.fi pickups in Hervanta, Tampere. Van + driver €50/h incl. VAT. Request a quote.' },
    h1: { fi: 'Muutto ja kuljetukset Hervannassa', en: 'Moving and transport in Hervanta' },
    intro: { fi: "Muutto Hervannassa: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto 75 €/h (sis. alv 25,5 %). Hoidamme yksiöt, soluhuoneet ja perheasunnot Hervannassa sekä muutot Vuorekseen, Hallilaan ja Lukonmäkeen.", en: "Moving in Hervanta: van and driver €50/h, mover and van €75/h (Finnish VAT 25.5% included). We move studios, shared-flat rooms and family homes in Hervanta, and to and from Vuores, Hallila and Lukonmäki." },
    sections: {
      fi: [
        { heading: "Opiskelijan muutto Hervannassa", paragraphs: [
          "Hervannassa on yliopiston kampus ja paljon opiskelija-asuntoja. Soluhuoneen tai yksiön tavarat mahtuvat yleensä yhteen kuormaan. Jos kaverit auttavat kantamisessa, edullisin valinta on pakettiauto ja kuljettaja.",
          "Tarkista vuokranantajalta, milloin saat uuden asunnon avaimet. Jos avaimet saa vasta puoliltapäivin, sovitaan nouto niin, ettei autoa tarvitse odotuttaa.",
        ] },
        { heading: "Kerrostalot, hissit ja pysäköinti", paragraphs: [
          "Hervanta on kerrostaloaluetta, joten hissi ratkaisee paljon. Kysy huoltoyhtiöltä, saako auton ajaa ulko-ovelle ja voiko hissin varata muuton ajaksi. Pidä käytävä vapaana, niin kantaminen sujuu nopeammin.",
        ] },
        { heading: "Tori-noudot ja yksittäiset tavarat", paragraphs: [
          "Ostitko käytetyn sohvan, sängyn tai pesukoneen? Haemme sen myyjältä ja tuomme Hervantaan. Kerro, onko myyjä apuna kantamassa vai otammeko muuttomiehen mukaan.",
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
      ],
      en: [
        { heading: "Student moves in Hervanta", paragraphs: [
          "Hervanta has a university campus and a lot of student housing. The contents of a shared-flat room or a studio usually fit in one load. If your friends help with carrying, a van and driver is the cheapest choice.",
          "Check with your landlord when you get the keys to the new flat. If the keys are only available at noon, we plan the pickup so the van does not have to wait.",
        ] },
        { heading: "Apartment blocks, lifts and parking", paragraphs: [
          "Hervanta is mostly apartment blocks, so the lift makes a big difference. Ask the maintenance company whether the van may drive up to the door and whether the lift can be reserved. Keep the hallway clear and the carrying goes faster.",
        ] },
        { heading: "Tori pickups and single items", paragraphs: [
          "Bought a used sofa, bed or washing machine? We collect it from the seller and bring it to Hervanta. Tell us whether the seller helps with carrying or whether we should bring a mover.",
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
      ],
    },
    faq: {
      fi: [
        { q: "Paljonko opiskelijan muutto Hervannassa maksaa?", a: "Pakettiauto ja kuljettaja maksaa 50 €/h ja muuttomies autolla 75 €/h (sis. alv 25,5 %). Vähimmäisaika on yksi tunti, minkä jälkeen laskutamme puolen tunnin jaksoissa." },
        { q: "Palveletteko englanniksi?", a: "Kyllä. Voit tehdä varauksen ja viestitellä kanssamme suomeksi tai englanniksi." },
      ],
      en: [
        { q: "How much does a student move in Hervanta cost?", a: "A van and driver costs €50/h and a mover with a van €75/h (Finnish VAT 25.5% included). The minimum is one hour, after which we bill in half-hour steps." },
        { q: "Do you serve customers in English?", a: "Yes. You can book and message us in English or Finnish." },
      ],
    },
  },
  {
    path: "/muuttopalvelu-pirkanmaa",
    areas: ['Pirkanmaa'],
    area: true,
    navLabel: {"fi": "Muuttopalvelu Pirkanmaa", "en": "Moving service Pirkanmaa"},
    title: {"fi": "Muuttopalvelu Pirkanmaa – muutot koko Pirkanmaalla | MoveX", "en": "Moving Service in Pirkanmaa, Finland | MoveX Logistics"},
    description: {"fi": "Muuttopalvelu Pirkanmaalla: Tampere, Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala, Valkeakoski, Sastamala ja muut kunnat. Alkaen 50 €/h sis. alv. Pyydä tarjous.", "en": "Moving service across Pirkanmaa: Tampere, Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala, Valkeakoski, Sastamala and more. From €50/h incl. VAT."},
    h1: {"fi": "Muuttopalvelu Pirkanmaa", "en": "Moving service in Pirkanmaa"},
    intro: {"fi": "MoveX Logistics on tamperelainen muuttopalvelu, joka hoitaa muutot koko Pirkanmaan alueella. Lähikunnissa (Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala) voit valita tuntihinnan alkaen 50 €/h. Muualle Pirkanmaalle – esimerkiksi Valkeakoskelle, Sastamalaan, Akaaseen, Orivedelle, Mänttä-Vilppulaan tai Ikaalisiin – teemme kiinteän tarjouksen, jotta tiedät hinnan etukäteen.", "en": "MoveX Logistics is a Tampere-based moving service covering the whole Pirkanmaa region. In the nearby municipalities (Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala) you can choose an hourly rate from €50/h. For the rest of Pirkanmaa – for example Valkeakoski, Sastamala, Akaa, Orivesi, Mänttä-Vilppula or Ikaalinen – we give a fixed quote so you know the price in advance."},
    sections: {
      fi: [
        { heading: "Muutot Pirkanmaan kunnissa", paragraphs: ["Kotimuutot yksiöstä perheasuntoon, opiskelijamuutot ja pienet muutot, kuten muutama huonekalu tai kodinkone.", "Muutot Tampereelta muualle Pirkanmaalle ja Pirkanmaalta Tampereelle – esimerkiksi Valkeakoski–Tampere tai Tampere–Sastamala.", "Mökki- ja varastomuutot sekä vanhojen tavaroiden vienti jäteasemalle samalla kertaa."] },
        { heading: "Näin muutto etenee", paragraphs: ["1. Lähetä tarjouspyyntö: osoitteet, muuttopäivä, asunnon koko tai tavaramäärä, kerrokset ja hissit.", "2. Saat vastauksen yleensä samana päivänä: tuntihinta-arvio tai kiinteä hinta.", "3. Muuttopäivänä tulemme sovittuun aikaan pakettiautolla ja tarvittaessa 1–3 muuttomiehen kanssa. Kuormat sidotaan ja suojataan huolellisesti."] },
        { heading: "Hinnat", paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Moves in Pirkanmaa municipalities", paragraphs: ["Home moves from studios to family homes, student moves and small moves such as a few pieces of furniture or appliances.", "Moves from Tampere to the rest of Pirkanmaa and back – for example Valkeakoski–Tampere or Tampere–Sastamala.", "Cottage and storage moves, and taking old items to the waste station in the same trip."] },
        { heading: "How the move works", paragraphs: ["1. Send a quote request: addresses, moving date, size of the home or amount of items, floors and lifts.", "2. You usually get an answer the same day: an hourly estimate or a fixed price.", "3. On moving day we arrive at the agreed time with a van and, if needed, 1–3 movers. Loads are strapped and protected carefully."] },
        { heading: "Prices", paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Mihin Pirkanmaan kuntiin teette muuttoja?", "a": "Koko Pirkanmaalle. Tampereella ja lähikunnissa (Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala) tuntihinnalla, muualle Pirkanmaalle kiinteällä tarjouksella."}, {"q": "Paljonko muutto Pirkanmaalla maksaa?", "a": "Lähialueella pakettiauto + kuljettaja 50 €/h ja 1–3 muuttomiestä + auto 75–125 €/h (sis. alv 25,5 %). Pidemmät matkat hinnoitellaan kiinteänä hintana reitin ja työn mukaan."}, {"q": "Voiko muuton varata viikonlopuksi?", "a": "Kyllä, palvelemme joka päivä klo 7–22. Kuun vaihde täyttyy nopeasti, joten varaa ajoissa."}],
      en: [{"q": "Which Pirkanmaa municipalities do you serve?", "a": "All of Pirkanmaa. Tampere and nearby municipalities (Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala) at hourly rates, the rest of Pirkanmaa with a fixed quote."}, {"q": "How much does a move in Pirkanmaa cost?", "a": "Locally, van + driver €50/h and 1–3 movers + van €75–125/h (Finnish VAT 25.5% included). Longer distances are priced as a fixed price based on the route and the job."}, {"q": "Can I book a move for the weekend?", "a": "Yes, we work every day 07:00–22:00. The turn of the month fills up quickly, so book early."}],
    },
  },
  {
    path: "/muuttofirma-pirkanmaa",
    areas: ['Pirkanmaa'],
    area: true,
    navLabel: {"fi": "Muuttofirma Pirkanmaa", "en": "Moving company Pirkanmaa"},
    title: {"fi": "Muuttofirma Pirkanmaa – edullinen muuttofirma Tampereelta | MoveX", "en": "Moving Company in Pirkanmaa | MoveX Logistics"},
    description: {"fi": "Etsitkö muuttofirmaa Pirkanmaalta? MoveX Logistics: selkeät tuntihinnat 50–125 €/h sis. alv, kiinteät tarjoukset, palvelu joka päivä klo 7–22. Pyydä tarjous.", "en": "Looking for a moving company in Pirkanmaa? MoveX Logistics: clear hourly rates €50–125/h incl. VAT, fixed quotes, open every day 07:00–22:00."},
    h1: {"fi": "Muuttofirma Pirkanmaa", "en": "Moving company in Pirkanmaa"},
    intro: {"fi": "Kun vertailet muuttofirmoja Pirkanmaalla, katso ainakin kolmea asiaa: onko hinta selvä etukäteen, sisältääkö se arvonlisäveron ja vastaako firma nopeasti. MoveX Logisticsilla tuntihinnat on kerrottu suoraan verkkosivuilla (alv 25,5 % sisältyy), ja kiinteän tarjouksen saat yleensä samana päivänä.", "en": "When you compare moving companies in Pirkanmaa, check at least three things: is the price clear in advance, does it include VAT, and does the company reply quickly. At MoveX Logistics the hourly rates are listed openly on the website (VAT 25.5% included), and you usually get a fixed quote the same day."},
    sections: {
      fi: [
        { heading: "Miksi MoveX Logistics?", paragraphs: ["Läpinäkyvä hinnoittelu: ei piilokuluja, ei erillistä starttimaksua – hinta on tuntihinta tai sovittu kiinteä hinta.", "Joustava miehitys: valitse pelkkä auto ja kuljettaja, tai 1–3 muuttomiestä kantamaan.", "Pieni ja ketterä yritys: saat suoraan yhteyden yrittäjään, ja aikataulut sovitaan joustavasti myös iltaisin ja viikonloppuisin."] },
        { heading: "Mitä tarjouspyyntöön kannattaa kertoa?", paragraphs: ["Lähtö- ja määräosoite sekä kerrokset ja hissit.", "Asunnon koko neliöinä tai lista isoista tavaroista (sohvat, kaapit, pesukone, jääkaappi).", "Toivottu päivä ja kellonaika sekä tarvitaanko kantoapua."] },
        { heading: "Hinnat", paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Why MoveX Logistics?", paragraphs: ["Transparent pricing: no hidden costs, no separate starting fee – the price is the hourly rate or an agreed fixed price.", "Flexible crew: choose just a van and driver, or 1–3 movers to carry.", "Small and agile company: you deal directly with the owner, and schedules are flexible, also evenings and weekends."] },
        { heading: "What to include in a quote request", paragraphs: ["Pickup and delivery addresses, floors and lifts.", "Size of the home in m² or a list of large items (sofas, wardrobes, washing machine, fridge).", "Preferred date and time, and whether you need help carrying."] },
        { heading: "Prices", paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Onko MoveX Logistics rekisteröity yritys?", "a": "Kyllä. MoveX Logistics on tamperelainen yritys, Y-tunnus 3615629-3."}, {"q": "Sisältyykö arvonlisävero hintoihin?", "a": "Kyllä, kaikki hinnat sisältävät alv 25,5 %."}, {"q": "Kuinka nopeasti saan tarjouksen?", "a": "Yleensä samana päivänä. Nopeimmin onnistuu WhatsAppilla tai sivun tarjouslomakkeella."}],
      en: [{"q": "Is MoveX Logistics a registered company?", "a": "Yes. MoveX Logistics is a Tampere-based company, business ID 3615629-3."}, {"q": "Is VAT included in the prices?", "a": "Yes, all prices include Finnish VAT 25.5%."}, {"q": "How quickly do I get a quote?", "a": "Usually the same day. Fastest via WhatsApp or the quote form on this site."}],
    },
  },
  {
    path: "/muuttoapu-tampere",
    area: true,
    navLabel: {"fi": "Muuttoapu Tampere", "en": "Moving help Tampere"},
    title: {"fi": "Muuttoapu Tampere – kantoapu ja muuttoauto kuljettajalla | MoveX", "en": "Moving Help in Tampere – Movers & Van | MoveX Logistics"},
    description: {"fi": "Muuttoapu Tampereella: muuttoauto kuljettajalla 50 €/h tai kantoapu 1–3 muuttomiehellä 75–125 €/h (sis. alv). Myös pienet muutot ja yksittäiset huonekalut.", "en": "Moving help in Tampere: van with driver €50/h or 1–3 movers €75–125/h (incl. VAT). Small moves and single furniture items too."},
    h1: {"fi": "Muuttoapu Tampere", "en": "Moving help in Tampere"},
    intro: {"fi": "Tarvitsetko vain vähän muuttoapua? Kaikki eivät tarvitse täyden palvelun muuttofirmaa. MoveX Logisticsilta saat juuri sen avun, jota tarvitset: pelkän muuttoauton kuljettajalla, kun kantajat ovat omasta takaa, tai 1–3 muuttomiestä, kun haluat että kantaminen hoidetaan puolestasi.", "en": "Need just a bit of moving help? Not everyone needs a full-service moving company. At MoveX Logistics you get exactly the help you need: just a van with a driver when you have your own carriers, or 1–3 movers when you want the carrying done for you."},
    sections: {
      fi: [
        { heading: "Valitse sopiva muuttoapu", paragraphs: ["Pakettiauto + kuljettaja (50 €/h): sinä ja ystäväsi kannatte, kuljettaja auttaa kuorman lastaamisessa ja sitomisessa.", "1 muuttomies + auto (75 €/h): kuljettaja kantaa kanssasi – sopii yksiöön ja pieniin muuttoihin.", "2–3 muuttomiestä + auto (100–125 €/h): isommat asunnot, raskaat kalusteet ja portaat ilman hissiä."] },
        { heading: "Muuttoapu myös pieniin töihin", paragraphs: ["Yksittäinen sohva, sänky tai kodinkone, IKEA- ja Tori.fi-noudot sekä varastomuutot.", "Vähimmäisveloitus on yksi tunti, ja sen jälkeen laskutus 30 minuutin jaksoissa – maksat vain käytetystä ajasta."] },
        { heading: "Hinnat", paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Choose the right help", paragraphs: ["Van + driver (€50/h): you and your friends carry, the driver helps load and strap.", "1 mover + van (€75/h): the driver carries with you – good for studios and small moves.", "2–3 movers + van (€100–125/h): larger homes, heavy furniture and stairs without a lift."] },
        { heading: "Help for small jobs too", paragraphs: ["A single sofa, bed or appliance, IKEA and Tori.fi pickups and storage moves.", "Minimum charge is one hour, then billing in 30-minute steps – you only pay for the time used."] },
        { heading: "Prices", paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Paljonko muuttoapu maksaa Tampereella?", "a": "Pakettiauto + kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h, 2 muuttomiestä + auto 100 €/h ja 3 muuttomiestä + auto 125 €/h (sis. alv 25,5 %)."}, {"q": "Voiko muuttoavun tilata samalle päivälle?", "a": "Usein kyllä, jos aikataulussa on tilaa. Kysy nopeimmin WhatsAppilla."}, {"q": "Tarvitseeko minun pakata itse?", "a": "Kyllä, pakkaa tavarat laatikoihin ennen muuttoa. Me hoidamme kantamisen, lastaamisen ja kuljetuksen."}],
      en: [{"q": "How much does moving help cost in Tampere?", "a": "Van + driver €50/h, 1 mover + van €75/h, 2 movers + van €100/h and 3 movers + van €125/h (Finnish VAT 25.5% included)."}, {"q": "Can I book moving help for the same day?", "a": "Often yes, if the schedule allows. Ask fastest via WhatsApp."}, {"q": "Do I need to pack myself?", "a": "Yes, please pack items into boxes before the move. We handle carrying, loading and transport."}],
    },
  },
  {
    path: "/muuttomiehet-tampere",
    area: true,
    navLabel: {"fi": "Muuttomiehet Tampere", "en": "Movers Tampere"},
    title: {"fi": "Muuttomiehet Tampere – 1–3 muuttomiestä ja pakettiauto | MoveX", "en": "Movers in Tampere – 1–3 Movers with a Van | MoveX Logistics"},
    description: {"fi": "Muuttomiehet Tampereella: 1 muuttomies + auto 75 €/h, 2 muuttomiestä 100 €/h, 3 muuttomiestä 125 €/h (sis. alv). Kokeneet kantajat, huolellinen sidonta.", "en": "Movers in Tampere: 1 mover + van €75/h, 2 movers €100/h, 3 movers €125/h (incl. VAT). Experienced carriers, careful strapping."},
    h1: {"fi": "Muuttomiehet Tampere", "en": "Movers in Tampere"},
    intro: {"fi": "Tarvitsetko muuttomiehet kantamaan raskaat tavarat? MoveX Logisticsin muuttomiehet kantavat, purkavat tarvittaessa yksinkertaiset kalusteet ja sitovat kuorman huolellisesti pakettiautoon. Valitse 1, 2 tai 3 muuttomiestä sen mukaan, kuinka paljon tavaraa on ja onko kohteessa hissiä.", "en": "Need movers to carry the heavy items? MoveX Logistics movers carry, take apart simple furniture when needed and strap the load carefully in the van. Choose 1, 2 or 3 movers depending on the amount of items and whether there is a lift."},
    sections: {
      fi: [
        { heading: "Montako muuttomiestä tarvitsen?", paragraphs: ["1 muuttomies: yksiö tai pieni kaksio, hissi tai vähän portaita, tai yksittäiset raskaat tavarat.", "2 muuttomiestä: kaksio–kolmio, isot sohvat ja kaapit tai portaat ilman hissiä.", "3 muuttomiestä: perheasunnot ja talot, kun halutaan muutto nopeasti valmiiksi."] },
        { heading: "Mitä muuttomiehet tekevät?", paragraphs: ["Kantavat laatikot ja huonekalut autoon ja uuteen kotiin haluamiisi huoneisiin.", "Suojaavat ja sitovat kuorman, jotta tavarat eivät liiku ajon aikana.", "Purkavat ja kokoavat tarvittaessa yksinkertaisia huonekaluja (esim. sängyt ja pöydät)."] },
        { heading: "Hinnat", paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "How many movers do I need?", paragraphs: ["1 mover: a studio or small one-bedroom, a lift or few stairs, or single heavy items.", "2 movers: one- to two-bedroom homes, large sofas and wardrobes, or stairs without a lift.", "3 movers: family homes and houses when you want the move done fast."] },
        { heading: "What do the movers do?", paragraphs: ["Carry boxes and furniture to the van and into the rooms you want in your new home.", "Protect and strap the load so nothing moves during the drive.", "Take apart and reassemble simple furniture when needed (e.g. beds and tables)."] },
        { heading: "Prices", paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Paljonko muuttomiehet maksavat Tampereella?", "a": "1 muuttomies + auto 75 €/h, 2 muuttomiestä + auto 100 €/h ja 3 muuttomiestä + auto 125 €/h (sis. alv 25,5 %)."}, {"q": "Voinko tilata pelkät muuttomiehet ilman autoa?", "a": "Ota yhteyttä ja kerro tilanteesta – sovitaan sinulle sopiva ratkaisu."}, {"q": "Kantavatteko pianon tai kassakaapin?", "a": "Erittäin raskaat erikoiskappaleet, kuten pianot ja kassakaapit, sovitaan aina erikseen. Kysy tarjous."}],
      en: [{"q": "How much do movers cost in Tampere?", "a": "1 mover + van €75/h, 2 movers + van €100/h and 3 movers + van €125/h (Finnish VAT 25.5% included)."}, {"q": "Can I book movers without the van?", "a": "Contact us and describe the situation – we will agree on a solution that suits you."}, {"q": "Do you carry pianos or safes?", "a": "Very heavy special items such as pianos and safes are always agreed separately. Ask for a quote."}],
    },
  },
  {
    path: "/muutto-tampere-helsinki",
    area: true, areas: ['Tampere', 'Helsinki'],
    navLabel: {"fi": "Muutto Tampere–Helsinki", "en": "Moving Tampere–Helsinki"},
    title: {"fi": "Muutto Tampere–Helsinki – muuttopalvelu, kiinteä hinta | MoveX", "en": "Moving Tampere–Helsinki – Fixed-Price Moving Service | MoveX"},
    description: {"fi": "Muutto Tampereelta Helsinkiin tai Helsingistä Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.", "en": "Moving from Tampere to Helsinki or from Helsinki to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day."},
    h1: {"fi": "Muutto Tampere–Helsinki", "en": "Moving between Tampere and Helsinki"},
    intro: {"fi": "Muutatko Tampereelta Helsinkiin tai Helsingistä Tampereelle? Matkaa on noin 180 km suuntaansa, ja ajoon kuluu noin 2 tuntia. Teemme kaukomuutot aina kiinteällä hinnalla, joten tiedät kokonaishinnan etukäteen – ei yllätyksiä tuntien tai kilometrien kanssa.", "en": "Moving from Tampere to Helsinki or from Helsinki to Tampere? The distance is about 180 km one way and the drive takes about 2 hours. Long-distance moves are always priced as a fixed price, so you know the total in advance – no surprises with hours or kilometres."},
    sections: {
      fi: [
        { heading: "Muutto Helsingistä Tampereelle", paragraphs: ["Muutatteko kahdesta asunnosta yhteen kotiin? Jos noudamme tavarat esimerkiksi Töölöstä ja Munkkiniemestä, erittele kummankin asunnon kalusteet ja laatikot. Kerro, milloin pääsemme sisään kumpaankin osoitteeseen ja milloin avaimet pitää palauttaa."] },
        { heading: "Mitä hintaan sisältyy?", paragraphs: ["Pakettiauto ja kuljettaja koko matkalle sekä ajo- ja polttoainekulut.", "Kantoapu valintasi mukaan: pelkkä kuljettaja tai 1–3 muuttomiestä.", "Kuorman suojaus ja sidonta. Hinta sisältää alv 25,5 %."] },
        { heading: "Mistä hinta muodostuu?", paragraphs: ["Tavaramäärä (asunnon koko tai lista isoista tavaroista) ja se, mahtuuko kaikki yhteen kuormaan.", "Kerrokset, hissit ja kantomatkat molemmissa päissä.", "Tarvittavien muuttomiesten määrä ja muuttopäivä."] },
        { heading: "Paluukuorma voi laskea hintaa", paragraphs: ["Jos automme ajaa jo samaa reittiä, voimme ottaa tavarasi paluukuormaan edullisemmin kuin erikseen ajettavalla matkalla. Tämä sopii hyvin yksittäisille huonekaluille ja pienille muutoille.", "Kerro tarjouspyynnössä kaikki sinulle sopivat päivät. Mitä joustavampi aikataulu, sitä helpommin löydämme sopivan kuorman. Paluukuorma riippuu ajoistamme, joten vahvistamme sen aina erikseen."] },
        { heading: "Pyydä tarjous", paragraphs: ["Lähetä lähtö- ja määräosoite, muuttopäivä, asunnon koko tai tavaralista sekä tieto kerroksista ja hisseistä. Lähetämme kiinteän hinnan yleensä samana päivänä."] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Moving from Helsinki to Tampere", paragraphs: ["Combining two flats into one home? For pickups in Töölö and Munkkiniemi, for example, list the furniture and boxes separately for each flat. Tell us when we can enter each address and when you must return the keys."] },
        { heading: "What does the price include?", paragraphs: ["Van and driver for the whole trip, plus driving and fuel costs.", "Carrying help as you choose: just the driver or 1–3 movers.", "Load protection and strapping. The price includes Finnish VAT 25.5%."] },
        { heading: "What affects the price?", paragraphs: ["Amount of items (size of the home or list of large items) and whether everything fits in one load.", "Floors, lifts and carrying distances at both ends.", "Number of movers needed and the moving date."] },
        { heading: "A return load can lower the price", paragraphs: ["If our van is already driving the same route, we can take your things as a return load for less than a separate trip. This works well for single pieces of furniture and small moves.", "Tell us every date that suits you. The more flexible you are, the easier it is to find a matching load. Return loads depend on our schedule, so we always confirm them separately."] },
        { heading: "Request a quote", paragraphs: ["Send the pickup and delivery addresses, moving date, home size or item list, and floors and lifts. We usually send a fixed price the same day."] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Paljonko muutto Tampereelta Helsinkiin maksaa?", "a": "Hinta riippuu tavaramäärästä, kerroksista ja tarvittavasta kantoavusta. Annamme kiinteän hinnan tarjouspyynnön perusteella – kysy tarjous, se on ilmainen."}, {"q": "Teettekö muuttoja myös Helsingistä Tampereelle?", "a": "Kyllä, ajamme molempiin suuntiin."}, {"q": "Mahtuuko koko asunto yhteen kuormaan?", "a": "Pakettiautoon mahtuu tyypillisesti yksiön tai pienen kaksion tavarat. Isommissa muutoissa kerromme tarjouksessa, tarvitaanko kaksi kuormaa."}],
      en: [{"q": "How much does a move from Tampere to Helsinki cost?", "a": "The price depends on the amount of items, floors and the carrying help needed. We give a fixed price based on your quote request – asking for a quote is free."}, {"q": "Do you also move from Helsinki to Tampere?", "a": "Yes, we drive both directions."}, {"q": "Will my whole home fit in one load?", "a": "The van typically fits the contents of a studio or small one-bedroom apartment. For larger moves we tell you in the quote if two loads are needed."}],
    },
  },
  {
    path: "/muutto-tampere-turku",
    area: true, areas: ['Tampere', 'Turku'],
    navLabel: {"fi": "Muutto Tampere–Turku", "en": "Moving Tampere–Turku"},
    title: {"fi": "Muutto Tampere–Turku – muuttopalvelu kiinteällä hinnalla | MoveX", "en": "Moving Tampere–Turku – Fixed-Price Moving Service | MoveX"},
    description: {"fi": "Muutto Tampereelta Turkuun tai Turusta Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.", "en": "Moving from Tampere to Turku or from Turku to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day."},
    h1: {"fi": "Muutto Tampere–Turku", "en": "Moving between Tampere and Turku"},
    intro: {"fi": "Muutatko Tampereelta Turkuun tai Turusta Tampereelle? Matkaa on noin 160 km suuntaansa, ja ajoon kuluu noin 2 tuntia. Teemme kaukomuutot aina kiinteällä hinnalla, joten tiedät kokonaishinnan etukäteen – ei yllätyksiä tuntien tai kilometrien kanssa.", "en": "Moving from Tampere to Turku or from Turku to Tampere? The distance is about 160 km one way and the drive takes about 2 hours. Long-distance moves are always priced as a fixed price, so you know the total in advance – no surprises with hours or kilometres."},
    sections: {
      fi: [
        { heading: "Muutto Turusta Tampereelle", paragraphs: ["Jos muutat Turun keskustasta ja autolle on pitkä kantomatka sisäpihalta, kerro lähin sallittu lastauspaikka. Kun osa tavaroista menee Tampereella asuntoon ja osa varastoon, merkitse laatikot eri väreillä ja ilmoita erillinen varasto-osoite etukäteen."] },
        { heading: "Mitä hintaan sisältyy?", paragraphs: ["Pakettiauto ja kuljettaja koko matkalle sekä ajo- ja polttoainekulut.", "Kantoapu valintasi mukaan: pelkkä kuljettaja tai 1–3 muuttomiestä.", "Kuorman suojaus ja sidonta. Hinta sisältää alv 25,5 %."] },
        { heading: "Mistä hinta muodostuu?", paragraphs: ["Tavaramäärä (asunnon koko tai lista isoista tavaroista) ja se, mahtuuko kaikki yhteen kuormaan.", "Kerrokset, hissit ja kantomatkat molemmissa päissä.", "Tarvittavien muuttomiesten määrä ja muuttopäivä."] },
        { heading: "Pyydä tarjous", paragraphs: ["Lähetä lähtö- ja määräosoite, muuttopäivä, asunnon koko tai tavaralista sekä tieto kerroksista ja hisseistä. Lähetämme kiinteän hinnan yleensä samana päivänä."] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Moving from Turku to Tampere", paragraphs: ["For a courtyard flat in central Turku, tell us where loading is allowed and how far the entrance is from the van. If part of the load goes into storage in Tampere, mark those boxes in another colour and include any separate storage address in advance."] },
        { heading: "What does the price include?", paragraphs: ["Van and driver for the whole trip, plus driving and fuel costs.", "Carrying help as you choose: just the driver or 1–3 movers.", "Load protection and strapping. The price includes Finnish VAT 25.5%."] },
        { heading: "What affects the price?", paragraphs: ["Amount of items (size of the home or list of large items) and whether everything fits in one load.", "Floors, lifts and carrying distances at both ends.", "Number of movers needed and the moving date."] },
        { heading: "Request a quote", paragraphs: ["Send the pickup and delivery addresses, moving date, home size or item list, and floors and lifts. We usually send a fixed price the same day."] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Paljonko muutto Tampereelta Turkuun maksaa?", "a": "Hinta riippuu tavaramäärästä, kerroksista ja tarvittavasta kantoavusta. Annamme kiinteän hinnan tarjouspyynnön perusteella – kysy tarjous, se on ilmainen."}, {"q": "Teettekö muuttoja myös Turusta Tampereelle?", "a": "Kyllä, ajamme molempiin suuntiin."}, {"q": "Mahtuuko koko asunto yhteen kuormaan?", "a": "Pakettiautoon mahtuu tyypillisesti yksiön tai pienen kaksion tavarat. Isommissa muutoissa kerromme tarjouksessa, tarvitaanko kaksi kuormaa."}],
      en: [{"q": "How much does a move from Tampere to Turku cost?", "a": "The price depends on the amount of items, floors and the carrying help needed. We give a fixed price based on your quote request – asking for a quote is free."}, {"q": "Do you also move from Turku to Tampere?", "a": "Yes, we drive both directions."}, {"q": "Will my whole home fit in one load?", "a": "The van typically fits the contents of a studio or small one-bedroom apartment. For larger moves we tell you in the quote if two loads are needed."}],
    },
  },
  {
    path: "/muutto-tampere-oulu",
    area: true, areas: ['Tampere', 'Oulu'],
    navLabel: {"fi": "Muutto Tampere–Oulu", "en": "Moving Tampere–Oulu"},
    title: {"fi": "Muutto Tampere–Oulu – muuttopalvelu kiinteällä hinnalla | MoveX", "en": "Moving Tampere–Oulu – Fixed-Price Moving Service | MoveX"},
    description: {"fi": "Muutto Tampereelta Ouluun tai Oulusta Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.", "en": "Moving from Tampere to Oulu or from Oulu to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day."},
    h1: {"fi": "Muutto Tampere–Oulu", "en": "Moving between Tampere and Oulu"},
    intro: {"fi": "Muutatko Tampereelta Ouluun tai Oulusta Tampereelle? Matkaa on noin 490 km suuntaansa, ja ajoon kuluu noin 6 tuntia. Teemme kaukomuutot aina kiinteällä hinnalla, joten tiedät kokonaishinnan etukäteen – ei yllätyksiä tuntien tai kilometrien kanssa.", "en": "Moving from Tampere to Oulu or from Oulu to Tampere? The distance is about 490 km one way and the drive takes about 6 hours. Long-distance moves are always priced as a fixed price, so you know the total in advance – no surprises with hours or kilometres."},
    sections: {
      fi: [
        { heading: "Muutto Oulusta Tampereelle", paragraphs: ["Tarkista ennen lähtöä, että myös varaston tavarat, kuten renkaat ja polkupyörät, ovat mukana tavaralistassa. Jos ajat itse Tampereelle, sovi kuka avaa oven, jos saavut muuttoauton jälkeen. Vahvistamme purkuajan erikseen."] },
        { heading: "Mitä hintaan sisältyy?", paragraphs: ["Pakettiauto ja kuljettaja koko matkalle sekä ajo- ja polttoainekulut.", "Kantoapu valintasi mukaan: pelkkä kuljettaja tai 1–3 muuttomiestä.", "Kuorman suojaus ja sidonta. Hinta sisältää alv 25,5 %."] },
        { heading: "Mistä hinta muodostuu?", paragraphs: ["Tavaramäärä (asunnon koko tai lista isoista tavaroista) ja se, mahtuuko kaikki yhteen kuormaan.", "Kerrokset, hissit ja kantomatkat molemmissa päissä.", "Tarvittavien muuttomiesten määrä ja muuttopäivä."] },
        { heading: "Pyydä tarjous", paragraphs: ["Lähetä lähtö- ja määräosoite, muuttopäivä, asunnon koko tai tavaralista sekä tieto kerroksista ja hisseistä. Lähetämme kiinteän hinnan yleensä samana päivänä."] },
        { heading: 'Toiminta-alue', paragraphs: [area.fi] },
      ],
      en: [
        { heading: "Moving from Oulu to Tampere", paragraphs: ["Count stored items such as spare tyres and bikes before finalising the list. If you drive separately to Tampere, arrange who will open the door if the van gets there first. We agree on the unloading time separately."] },
        { heading: "What does the price include?", paragraphs: ["Van and driver for the whole trip, plus driving and fuel costs.", "Carrying help as you choose: just the driver or 1–3 movers.", "Load protection and strapping. The price includes Finnish VAT 25.5%."] },
        { heading: "What affects the price?", paragraphs: ["Amount of items (size of the home or list of large items) and whether everything fits in one load.", "Floors, lifts and carrying distances at both ends.", "Number of movers needed and the moving date."] },
        { heading: "Request a quote", paragraphs: ["Send the pickup and delivery addresses, moving date, home size or item list, and floors and lifts. We usually send a fixed price the same day."] },
        { heading: 'Service area', paragraphs: [area.en] },
      ],
    },
    faq: {
      fi: [{"q": "Paljonko muutto Tampereelta Ouluun maksaa?", "a": "Hinta riippuu tavaramäärästä, kerroksista ja tarvittavasta kantoavusta. Annamme kiinteän hinnan tarjouspyynnön perusteella – kysy tarjous, se on ilmainen."}, {"q": "Teettekö muuttoja myös Oulusta Tampereelle?", "a": "Kyllä, ajamme molempiin suuntiin."}, {"q": "Mahtuuko koko asunto yhteen kuormaan?", "a": "Pakettiautoon mahtuu tyypillisesti yksiön tai pienen kaksion tavarat. Isommissa muutoissa kerromme tarjouksessa, tarvitaanko kaksi kuormaa."}],
      en: [{"q": "How much does a move from Tampere to Oulu cost?", "a": "The price depends on the amount of items, floors and the carrying help needed. We give a fixed price based on your quote request – asking for a quote is free."}, {"q": "Do you also move from Oulu to Tampere?", "a": "Yes, we drive both directions."}, {"q": "Will my whole home fit in one load?", "a": "The van typically fits the contents of a studio or small one-bedroom apartment. For larger moves we tell you in the quote if two loads are needed."}],
    },
  },
  {
    path: '/muuttopalvelu-helsinki',
    areas: ['Helsinki'],
    area: true,
    navLabel: { fi: 'Muutto Helsinki', en: 'Moving Helsinki' },
    title: { fi: 'Muuttopalvelu Helsinki – muuttofirma ja kuljetukset | MoveX', en: 'Moving Service Helsinki – Movers & Van with Driver | MoveX' },
    description: { fi: 'Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Helsingissä. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.', en: 'Moves, furniture transport, IKEA and Tori.fi pickups in Helsinki. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.' },
    h1: { fi: 'Muuttopalvelu Helsinki', en: 'Moving service in Helsinki' },
    intro: { fi: 'Muutto ja kuljetus Helsingissä: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto alkaen 75 €/h (sis. alv 25,5 %). Hoidamme kotimuutot, opiskelijamuutot, pienyritysmuutot, huonekalu- ja kodinkonekuljetukset sekä IKEA- ja Tori.fi-noudot. Palvelemme joka päivä klo 7–22. Haluatko tietää hinnan etukäteen? Pyydä kiinteä tarjous.', en: 'Moving and transport in Helsinki: van + driver €50/h, mover + van from €75/h (Finnish VAT 25.5% included). We handle home, student and small business moves, furniture and appliance transport, and IKEA and Tori.fi pickups. We work every day 07:00–22:00. Want to know the price in advance? Ask for a fixed quote.' },
    sections: {
      fi: [
        { heading: 'Palvelut Helsingissä', paragraphs: [
          'Muutamme yksiöitä, kaksioita ja perheasuntoja sekä pieniä toimistoja ja liiketiloja. Voit tilata pelkän pakettiauton kuljettajineen tai 1–3 muuttomiestä kantamaan.',
          'Kuljetamme myös yksittäiset sohvat, sängyt ja kodinkoneet sekä haemme Tori.fi- ja Marketplace-ostokset. Tavarat suojataan muuttopeitoilla ja kuorma sidotaan huolellisesti.',
        ] },
        { heading: 'Muutto kantakaupungissa tai esikaupungissa', paragraphs: [
          'Kalliossa, Töölössä ja Kampissa ratkaisevat usein sisäpiha, vanhan talon pieni hissi ja paikka, johon auton saa pysäyttää. Mittaa hissin ovi ja suurin kaluste sekä kerro, kuljetaanko asuntoon kadulta vai pihan kautta.',
          'Vuosaaressa, Kontulassa ja Malmilla kantomatka pihatieltä rappuun voi olla pitkä. Kerro arvio metreinä, niin osaamme ehdottaa sopivaa määrää kantajia.',
        ] },
        { heading: 'Alueet', paragraphs: [
          'Palvelemme koko Helsingin alueella, esimerkiksi: Kallio, Kamppi, Töölö, Pasila, Herttoniemi, Itäkeskus, Vuosaari, Kontula, Malmi, Oulunkylä, Munkkiniemi ja Lauttasaari.',
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [areaHki.fi] },
      ],
      en: [
        { heading: 'Services in Helsinki', paragraphs: [
          'We move studios, one-bedroom and family homes, as well as small offices and shops. Book just a van with a driver, or 1–3 movers to do the carrying.',
          'We also deliver single sofas, beds and appliances and collect Tori.fi and Marketplace purchases. Items are wrapped in moving blankets and the load is strapped down carefully.',
        ] },
        { heading: 'Moving in the inner city or the suburbs', paragraphs: [
          'In Kallio, Töölö and Kamppi, the courtyard, a small lift in an old building and a place to stop the van often matter most. Measure the lift door and your largest piece, and tell us if the entrance is from the street or through the yard.',
          'In Vuosaari, Kontula and Malmi the walk from the access road to the stairwell can be long. Give us an estimate in metres so we can suggest how many movers you need.',
        ] },
        { heading: 'Areas', paragraphs: [
          'We cover all of Helsinki, for example: Kallio, Kamppi, Töölö, Pasila, Herttoniemi, Itäkeskus, Vuosaari, Kontula, Malmi, Oulunkylä, Munkkiniemi and Lauttasaari.',
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [areaHki.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko muutto Helsingissä maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h, 2 muuttomiestä + auto 100 €/h ja 3 muuttomiestä + auto 125 €/h (sis. alv 25,5 %). Voit myös pyytää kiinteän hinnan.' },
        { q: 'Kuinka nopeasti pääsette paikalle?', a: 'Kiireellinenkin kuljetus onnistuu usein samana tai seuraavana päivänä. Kysy vapaat ajat WhatsAppilla tai puhelimella.' },
        { q: 'Teettekö muuttoja Helsingistä muualle Suomeen?', a: 'Kyllä. Kaukomuutot, esimerkiksi Tampereelle, Turkuun tai Ouluun, tehdään kiinteällä tarjouksella. Kerro osoitteet, muuttopäivä, asunnon koko tai tavaramäärä ja tarvittavat palvelut.' },
      ],
      en: [
        { q: 'How much does a move in Helsinki cost?', a: 'Van + driver €50/hour, 1 mover + van €75/hour, 2 movers + van €100/hour and 3 movers + van €125/hour (Finnish VAT 25.5% included). You can also ask for a fixed price.' },
        { q: 'How quickly can you come?', a: 'Even an urgent job is often possible the same or next day. Ask for free times on WhatsApp or by phone.' },
        { q: 'Do you move people from Helsinki to other parts of Finland?', a: 'Yes. Long-distance moves, for example to Tampere, Turku or Oulu, are priced as a fixed quote. Send the addresses, the moving date, the size of the home or the amount of items and the services you need.' },
      ],
    },
  },
  {
    path: '/muutto-espoo',
    areas: ['Espoo'],
    area: true,
    navLabel: { fi: 'Muutto Espoo', en: 'Moving Espoo' },
    title: { fi: 'Muuttopalvelu Espoo – muuttofirma ja kuljetukset Espoossa | MoveX', en: 'Moving Service Espoo – Movers & Van with Driver | MoveX Logistics' },
    description: { fi: 'Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Espoossa. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.', en: 'Moves, furniture transport, IKEA and Tori.fi pickups in Espoo. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.' },
    h1: { fi: 'Muuttopalvelu Espoo', en: 'Moving service in Espoo' },
    intro: { fi: 'Muutto ja kuljetus Espoossa: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto alkaen 75 €/h (sis. alv 25,5 %). Hoidamme kotimuutot, opiskelijamuutot, pienyritysmuutot, huonekalu- ja kodinkonekuljetukset sekä IKEA- ja Tori.fi-noudot. Palvelemme joka päivä klo 7–22. Haluatko tietää hinnan etukäteen? Pyydä kiinteä tarjous.', en: 'Moving and transport in Espoo: van + driver €50/h, mover + van from €75/h (Finnish VAT 25.5% included). We handle home, student and small business moves, furniture and appliance transport, and IKEA and Tori.fi pickups. We work every day 07:00–22:00. Want to know the price in advance? Ask for a fixed quote.' },
    sections: {
      fi: [
        { heading: 'Palvelut Espoossa', paragraphs: [
          'Hoidamme muutot kerrostaloista, rivitaloista ja omakotitaloista. Jos sinulla on omat kantajat, pakettiauto ja kuljettaja riittävät. Muuten saat mukaan 1–3 muuttomiestä.',
          'Haemme kalusteet IKEA Espoosta, muista myymälöistä tai yksityiseltä myyjältä ja viemme vanhan huonekalun pois samalla käynnillä, kun siitä sovitaan etukäteen.',
        ] },
        { heading: 'Rivitalosta, omakotitalosta vai kampukselta?', paragraphs: [
          'Rivi- ja omakotitaloissa tavaraa kertyy myös autotalliin, varastoon ja pihalle. Laske mukaan polkupyörät, renkaat ja puutarhakalusteet, jotta kuorman koko arvioidaan oikein.',
          'Otaniemessä ja Tapiolassa kannattaa tarkistaa, mille ovelle autolla pääsee ja milloin avaimet saa. Matinkylän ja Leppävaaran kerrostaloissa hissin voi joskus varata muuttoa varten, joten kysy asiasta taloyhtiöltä.',
        ] },
        { heading: 'Alueet', paragraphs: [
          'Palvelemme koko Espoon alueella, esimerkiksi: Leppävaara, Tapiola, Otaniemi, Matinkylä, Olari, Espoonlahti, Kivenlahti, Espoon keskus, Kauklahti ja Niittykumpu.',
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [areaHki.fi] },
      ],
      en: [
        { heading: 'Services in Espoo', paragraphs: [
          'We move people from apartments, terraced houses and detached homes. If you have your own helpers, a van and driver will do. If not, we bring 1–3 movers.',
          'We collect furniture from IKEA Espoo, other stores or a private seller, and can take an old piece away on the same visit if agreed beforehand.',
        ] },
        { heading: 'Terraced house, detached home or campus?', paragraphs: [
          'Houses tend to have extra items in the garage, shed and garden. Include bikes, tyres and garden furniture so the size of the load is estimated correctly.',
          'In Otaniemi and Tapiola, check which door a van can reach and when you get your keys. Some apartment buildings in Matinkylä and Leppävaara let residents reserve the lift for a move, so ask your housing company.',
        ] },
        { heading: 'Areas', paragraphs: [
          'We cover all of Espoo, for example: Leppävaara, Tapiola, Otaniemi, Matinkylä, Olari, Espoonlahti, Kivenlahti, Espoon keskus, Kauklahti and Niittykumpu.',
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [areaHki.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko muutto Espoossa maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h, 2 muuttomiestä + auto 100 €/h ja 3 muuttomiestä + auto 125 €/h (sis. alv 25,5 %). Voit myös pyytää kiinteän hinnan.' },
        { q: 'Kuinka nopeasti pääsette paikalle?', a: 'Kiireellinenkin kuljetus onnistuu usein samana tai seuraavana päivänä. Kysy vapaat ajat WhatsAppilla tai puhelimella.' },
        { q: 'Teettekö muuttoja Espoosta muualle Suomeen?', a: 'Kyllä. Kaukomuutot, esimerkiksi Tampereelle, Turkuun tai Ouluun, tehdään kiinteällä tarjouksella. Kerro osoitteet, muuttopäivä, asunnon koko tai tavaramäärä ja tarvittavat palvelut.' },
      ],
      en: [
        { q: 'How much does a move in Espoo cost?', a: 'Van + driver €50/hour, 1 mover + van €75/hour, 2 movers + van €100/hour and 3 movers + van €125/hour (Finnish VAT 25.5% included). You can also ask for a fixed price.' },
        { q: 'How quickly can you come?', a: 'Even an urgent job is often possible the same or next day. Ask for free times on WhatsApp or by phone.' },
        { q: 'Do you move people from Espoo to other parts of Finland?', a: 'Yes. Long-distance moves, for example to Tampere, Turku or Oulu, are priced as a fixed quote. Send the addresses, the moving date, the size of the home or the amount of items and the services you need.' },
      ],
    },
  },
  {
    path: '/muutto-vantaa',
    areas: ['Vantaa'],
    area: true,
    navLabel: { fi: 'Muutto Vantaa', en: 'Moving Vantaa' },
    title: { fi: 'Muuttopalvelu Vantaa – muuttofirma ja kuljetukset | MoveX', en: 'Moving Service Vantaa – Movers & Van with Driver | MoveX' },
    description: { fi: 'Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Vantaalla. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.', en: 'Moves, furniture transport, IKEA and Tori.fi pickups in Vantaa. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.' },
    h1: { fi: 'Muuttopalvelu Vantaa', en: 'Moving service in Vantaa' },
    intro: { fi: 'Muutto ja kuljetus Vantaalla: pakettiauto ja kuljettaja 50 €/h, muuttomies ja auto alkaen 75 €/h (sis. alv 25,5 %). Hoidamme kotimuutot, opiskelijamuutot, pienyritysmuutot, huonekalu- ja kodinkonekuljetukset sekä IKEA- ja Tori.fi-noudot. Palvelemme joka päivä klo 7–22. Haluatko tietää hinnan etukäteen? Pyydä kiinteä tarjous.', en: 'Moving and transport in Vantaa: van + driver €50/h, mover + van from €75/h (Finnish VAT 25.5% included). We handle home, student and small business moves, furniture and appliance transport, and IKEA and Tori.fi pickups. We work every day 07:00–22:00. Want to know the price in advance? Ask for a fixed quote.' },
    sections: {
      fi: [
        { heading: 'Palvelut Vantaalla', paragraphs: [
          'Teemme koti- ja opiskelijamuutot sekä pienten yritysten kuljetukset. Valitse kuljettaja ja pakettiauto tai pyydä lisäksi 1–3 muuttomiestä.',
          'Noudamme huonekaluja ja kodinkoneita myymälöistä, varastoista ja yksityisiltä myyjiltä. Suojaamme tavarat muuttopeitoilla ja kiinnitämme kuorman ennen lähtöä.',
        ] },
        { heading: 'Asunto, varasto vai yritystila?', paragraphs: [
          'Jos osa tavaroista on asunnossa Tikkurilassa tai Myyrmäessä ja osa pienvarastossa, tee kaksi listaa. Kerro varaston aukioloaika ja kumpi osoite tyhjennetään ensin.',
          'Aviapoliksen toimistoissa ja yritystiloissa tarvitaan usein sovittu lastausaika ja henkilö, joka päästää sisään. Kivistössä ja Koivukylässä tarkista hissin koko ja kantomatka parkkipaikalta.',
        ] },
        { heading: 'Alueet', paragraphs: [
          'Palvelemme koko Vantaan alueella, esimerkiksi: Tikkurila, Myyrmäki, Martinlaakso, Koivukylä, Hakunila, Korso, Aviapolis, Kivistö ja Länsimäki.',
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [areaHki.fi] },
      ],
      en: [
        { heading: 'Services in Vantaa', paragraphs: [
          'We handle home and student moves and transport for small businesses. Choose a van with a driver, or add 1–3 movers.',
          'We collect furniture and appliances from stores, storage units and private sellers. Everything is covered with moving blankets and secured before we drive.',
        ] },
        { heading: 'Flat, storage unit or business premises?', paragraphs: [
          'If some of your things are in a flat in Tikkurila or Myyrmäki and the rest in storage, make two lists. Tell us when the storage is open and which address to empty first.',
          'Offices and business premises in Aviapolis often need an agreed loading time and someone to let us in. In Kivistö and Koivukylä, check the size of the lift and the walk from the parking area.',
        ] },
        { heading: 'Areas', paragraphs: [
          'We cover all of Vantaa, for example: Tikkurila, Myyrmäki, Martinlaakso, Koivukylä, Hakunila, Korso, Aviapolis, Kivistö and Länsimäki.',
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [areaHki.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko muutto Vantaalla maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h, 1 muuttomies + auto 75 €/h, 2 muuttomiestä + auto 100 €/h ja 3 muuttomiestä + auto 125 €/h (sis. alv 25,5 %). Voit myös pyytää kiinteän hinnan.' },
        { q: 'Kuinka nopeasti pääsette paikalle?', a: 'Kiireellinenkin kuljetus onnistuu usein samana tai seuraavana päivänä. Kysy vapaat ajat WhatsAppilla tai puhelimella.' },
        { q: 'Teettekö muuttoja Vantaalta muualle Suomeen?', a: 'Kyllä. Kaukomuutot, esimerkiksi Tampereelle, Turkuun tai Ouluun, tehdään kiinteällä tarjouksella. Kerro osoitteet, muuttopäivä, asunnon koko tai tavaramäärä ja tarvittavat palvelut.' },
      ],
      en: [
        { q: 'How much does a move in Vantaa cost?', a: 'Van + driver €50/hour, 1 mover + van €75/hour, 2 movers + van €100/hour and 3 movers + van €125/hour (Finnish VAT 25.5% included). You can also ask for a fixed price.' },
        { q: 'How quickly can you come?', a: 'Even an urgent job is often possible the same or next day. Ask for free times on WhatsApp or by phone.' },
        { q: 'Do you move people from Vantaa to other parts of Finland?', a: 'Yes. Long-distance moves, for example to Tampere, Turku or Oulu, are priced as a fixed quote. Send the addresses, the moving date, the size of the home or the amount of items and the services you need.' },
      ],
    },
  },
  {
    path: '/muuttofirma-helsinki',
    areas: ['Helsinki'],
    area: true,
    navLabel: { fi: 'Muuttofirma Helsinki', en: 'Moving company Helsinki' },
    title: { fi: 'Muuttofirma Helsinki, Espoo ja Vantaa | MoveX Logistics', en: 'Moving Company Helsinki, Espoo & Vantaa – Movers & Van | MoveX' },
    description: { fi: 'Muuttofirma pääkaupunkiseudulla: muuttomiehet ja pakettiauto koti- ja yritysmuuttoihin. Alk. 50 €/h sis. alv, myös kiinteä hinta. Pyydä tarjous.', en: 'Moving company in the Helsinki region: movers and a van for home and business moves. From €50/h incl. VAT, fixed prices available. Request a quote.' },
    h1: { fi: 'Muuttofirma Helsinki ja pääkaupunkiseutu', en: 'Moving company in Helsinki and the capital region' },
    intro: { fi: 'Etsitkö muuttofirmaa Helsingistä, Espoosta tai Vantaalta? MoveX Logistics hoitaa yksiöiden, kaksioiden ja perheasuntojen muutot sekä pienyritysten muutot koko pääkaupunkiseudulla. Hinnat ovat selkeät: pakettiauto + kuljettaja 50 €/h ja muuttomies + auto 75 €/h (sis. alv 25,5 %). Halutessasi saat kiinteän hinnan etukäteen.', en: 'Looking for a moving company in Helsinki, Espoo or Vantaa? MoveX Logistics handles studio, one-bedroom and family moves as well as small business moves across the capital region. Prices are clear: van + driver €50/h and mover + van €75/h (Finnish VAT 25.5% included). If you prefer, you get a fixed price in advance.' },
    sections: {
      fi: [
        { heading: 'Miksi MoveX?', paragraphs: [
          'Selkeät tuntihinnat Helsingissä, Espoossa, Vantaalla ja lähikunnissa, myös näiden välillä – laskutus alkaa, kun työ alkaa osoitteessasi. Pidemmille reiteille saat kiinteän hinnan.',
          'Nopeatkin muutot onnistuvat usein samana tai seuraavana päivänä.',
          'Tavarat suojataan muuttopeitoilla ja kuorma sidotaan huolellisesti.',
          'Palvelemme suomeksi ja englanniksi joka päivä klo 7–22.',
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [areaHki.fi] },
      ],
      en: [
        { heading: 'Why MoveX?', paragraphs: [
          'Clear hourly prices in Helsinki, Espoo, Vantaa and the nearby towns, also between them – billing starts when the work starts at your address. For longer routes you get a fixed price.',
          'Even urgent moves are often possible the same or next day.',
          'Goods are protected with moving blankets and the load is strapped carefully.',
          'We serve in Finnish and English every day from 7:00 to 22:00.',
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [areaHki.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko muuttofirma maksaa Helsingissä?', a: 'Jos kannat itse, pakettiauto + kuljettaja maksaa 50 €/h. Jos haluat kantoapua, 1 muuttomies + auto on 75 €/h ja 2 muuttomiestä + auto 100 €/h (sis. alv).' },
        { q: 'Saako kiinteän hinnan?', a: 'Kyllä. Kerro osoitteet, kerrokset ja hissit sekä tavaramäärä, niin lähetämme kiinteän hinnan ennen muuttoa.' },
        { q: 'Onko aloitusmaksua?', a: 'Ei. Tuntityössä laskutus alkaa, kun työ alkaa asiakkaan osoitteessa.' },
      ],
      en: [
        { q: 'How much does a moving company cost in Helsinki?', a: 'If you carry yourself, van + driver is €50/h. If you want carrying help, 1 mover + van is €75/h and 2 movers + van €100/h (incl. VAT).' },
        { q: 'Can I get a fixed price?', a: 'Yes. Send the addresses, floors and lifts and the amount of items, and we send a fixed price before the move.' },
        { q: 'Is there a start fee?', a: 'No. For hourly jobs, billing starts when the work starts at your address.' },
      ],
    },
  },
  {
    path: '/huonekalukuljetus-helsinki',
    areas: ['Helsinki'],
    area: true,
    navLabel: { fi: 'Huonekalukuljetus Helsinki', en: 'Furniture transport Helsinki' },
    title: { fi: 'Huonekalukuljetus Helsinki, Espoo, Vantaa – IKEA ja Tori | MoveX', en: 'Furniture Transport Helsinki, Espoo & Vantaa – IKEA, Tori | MoveX' },
    description: { fi: 'Sohvan, sängyn, kaapin tai kodinkoneen kuljetus pääkaupunkiseudulla. IKEA-, Tori.fi- ja Marketplace-noudot. Pakettiauto + kuljettaja 50 €/h sis. alv.', en: 'Sofa, bed, wardrobe or appliance transport in the Helsinki region. IKEA, Tori.fi and Marketplace pickups. Van + driver €50/h incl. VAT.' },
    h1: { fi: 'Huonekalukuljetus Helsinki, Espoo ja Vantaa', en: 'Furniture transport in Helsinki, Espoo and Vantaa' },
    intro: { fi: 'Tarvitsetko sohvan, sängyn, kaapin, pöydän tai kodinkoneen kuljetuksen pääkaupunkiseudulla? Haemme tavarat kaupasta, IKEAsta (Espoo ja Vantaa) tai Tori.fi- ja Marketplace-myyjältä ja tuomme ne kotiisi. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h (sis. alv 25,5 %).', en: 'Need a sofa, bed, wardrobe, table or appliance moved in the capital region? We pick items up from a store, IKEA (Espoo and Vantaa) or a Tori.fi or Marketplace seller and bring them to your home. Van + driver €50/h, mover + van €75/h (Finnish VAT 25.5% included).' },
    sections: {
      fi: [
        { heading: 'Mitä kuljetamme?', paragraphs: [
          'Sohvat, sängyt, kaapit, pöydät ja muut huonekalut.',
          'Pesukoneet, jääkaapit, pakastimet ja liedet.',
          'IKEA-ostokset sekä Tori.fi- ja Marketplace-kaupat.',
          'Vanhojen huonekalujen vienti jäteasemalle.',
        ] },
        { heading: 'Hinnat', paragraphs: [...prices.fi, priceNote.fi] },
        { heading: 'Toiminta-alue', paragraphs: [areaHki.fi] },
      ],
      en: [
        { heading: 'What do we transport?', paragraphs: [
          'Sofas, beds, wardrobes, tables and other furniture.',
          'Washing machines, fridges, freezers and stoves.',
          'IKEA purchases and Tori.fi and Marketplace deals.',
          'Old furniture taken to the waste station.',
        ] },
        { heading: 'Prices', paragraphs: [...prices.en, priceNote.en] },
        { heading: 'Service area', paragraphs: [areaHki.en] },
      ],
    },
    faq: {
      fi: [
        { q: 'Paljonko sohvan kuljetus Helsingissä maksaa?', a: 'Pakettiauto + kuljettaja 50 €/h tai muuttomies + auto 75 €/h (sis. alv). Lyhyt kuljetus kestää usein noin tunnin.' },
        { q: 'Haetteko IKEAsta?', a: 'Kyllä, haemme IKEA Espoosta ja IKEA Vantaalta sekä muista kaupoista.' },
        { q: 'Kannatteko tavarat sisälle?', a: 'Kyllä, kun valitset muuttomies + auto -vaihtoehdon. Kerro kerros ja onko hissi.' },
      ],
      en: [
        { q: 'How much does sofa transport in Helsinki cost?', a: 'Van + driver €50/h or mover + van €75/h (incl. VAT). A short delivery often takes about an hour.' },
        { q: 'Do you pick up from IKEA?', a: 'Yes, we pick up from IKEA Espoo and IKEA Vantaa as well as other stores.' },
        { q: 'Do you carry items inside?', a: 'Yes, when you choose the mover + van option. Tell us the floor and whether there is a lift.' },
      ],
    },
  },
  ...movingGuides,
];

const englishSlugs: Record<string, string> = {
  ...Object.fromEntries(movingGuides.map((guide) => [guide.path, guide.enPath])),
  '/muuttopalvelu-tampere': '/en/moving-service-tampere',
  '/muuttofirma-tampere': '/en/moving-company-tampere',
  '/huonekalukuljetus-tampere': '/en/furniture-transport-tampere',
  '/pieni-muutto-tampere': '/en/small-move-tampere',
  '/kuljetuspalvelu-tampere': '/en/transport-service-tampere',
  '/muuttopalvelu-hinta-tampere': '/en/moving-cost-tampere',
  '/ikea-kuljetus-tampere': '/en/ikea-delivery-tampere',
  '/tori-nouto-tampere': '/en/marketplace-pickup-tampere',
  '/kodinkonekuljetus-tampere': '/en/appliance-transport-tampere',
  '/opiskelijamuutto-tampere': '/en/student-move-tampere',
  '/kaatopaikkakuljetus-tampere': '/en/junk-removal-tampere',
  '/edullinen-muuttopalvelu-tampere': '/en/cheap-movers-tampere',
  '/edullinen-kuljetus-tampere': '/en/cheap-transport-tampere',
  '/muutto-nokia': '/en/moving-nokia',
  '/muutto-ylojarvi': '/en/moving-ylojarvi',
  '/muutto-pirkkala': '/en/moving-pirkkala',
  '/muutto-lempaala': '/en/moving-lempaala',
  '/muutto-kangasala': '/en/moving-kangasala',
  '/muutto-hervanta': '/en/moving-hervanta',
  "/muuttopalvelu-pirkanmaa": "/en/moving-service-pirkanmaa",
  "/muuttofirma-pirkanmaa": "/en/moving-company-pirkanmaa",
  "/muuttoapu-tampere": "/en/moving-help-tampere",
  "/muuttomiehet-tampere": "/en/movers-tampere",
  "/muutto-tampere-helsinki": "/en/moving-tampere-helsinki",
  "/muutto-tampere-turku": "/en/moving-tampere-turku",
  "/muutto-tampere-oulu": "/en/moving-tampere-oulu",
  "/muuttopalvelu-helsinki": "/en/moving-service-helsinki",
  "/muutto-espoo": "/en/moving-espoo",
  "/muutto-vantaa": "/en/moving-vantaa",
  "/muuttofirma-helsinki": "/en/moving-company-helsinki",
  "/huonekalukuljetus-helsinki": "/en/furniture-transport-helsinki",
};

export function getLandingPage(path: string) {
  const normalized = path.replace(/\/+$/, '') || '/';
  const finnishPath = Object.entries(englishSlugs).find(([, english]) => english === normalized)?.[0] ?? normalized;
  return landingPages.find((p) => p.path === finnishPath);
}

export function getLocalizedPath(path: string, lang: Lang) {
  const localized = lang === 'en'
    ? englishSlugs[path] ?? (path === '/' ? '/en/' : '/en' + path)
    : path;
  return localized === '/' ? '/' : `${localized.replace(/\/+$/, '')}/`;
}
