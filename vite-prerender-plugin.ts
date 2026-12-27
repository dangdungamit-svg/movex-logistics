import { movingGuides } from './src/i18n/movingGuides';
import { build as esbuildBuild } from 'esbuild';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { blogArticles } from './src/i18n/blog';
import { PRIVACY, TERMS } from './src/i18n/legal';
import { SERVICES } from './src/i18n/servicesPage';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const origin = 'https://movexlogistics.fi';

const languagePairs = [
  ['/', '/en'],
  ['/muuttopalvelu-tampere', '/en/moving-service-tampere'],
  ['/muuttofirma-tampere', '/en/moving-company-tampere'],
  ['/huonekalukuljetus-tampere', '/en/furniture-transport-tampere'],
  ['/pieni-muutto-tampere', '/en/small-move-tampere'],
  ['/kuljetuspalvelu-tampere', '/en/transport-service-tampere'],
  ['/muuttopalvelu-hinta-tampere', '/en/moving-cost-tampere'],
  ['/ikea-kuljetus-tampere', '/en/ikea-delivery-tampere'],
  ['/tori-nouto-tampere', '/en/marketplace-pickup-tampere'],
  ['/kodinkonekuljetus-tampere', '/en/appliance-transport-tampere'],
  ['/opiskelijamuutto-tampere', '/en/student-move-tampere'],
  ['/kaatopaikkakuljetus-tampere', '/en/junk-removal-tampere'],
  ['/edullinen-muuttopalvelu-tampere', '/en/cheap-movers-tampere'],
  ['/edullinen-kuljetus-tampere', '/en/cheap-transport-tampere'],
  ['/muutto-nokia', '/en/moving-nokia'],
  ['/muutto-ylojarvi', '/en/moving-ylojarvi'],
  ['/muutto-pirkkala', '/en/moving-pirkkala'],
  ['/muutto-lempaala', '/en/moving-lempaala'],
  ['/muutto-kangasala', '/en/moving-kangasala'],
  ['/muutto-hervanta', '/en/moving-hervanta'],
  ["/muuttopalvelu-pirkanmaa", "/en/moving-service-pirkanmaa"],
  ["/muuttofirma-pirkanmaa", "/en/moving-company-pirkanmaa"],
  ["/muuttoapu-tampere", "/en/moving-help-tampere"],
  ["/muuttomiehet-tampere", "/en/movers-tampere"],
  ["/muutto-tampere-helsinki", "/en/moving-tampere-helsinki"],
  ["/muutto-tampere-turku", "/en/moving-tampere-turku"],
  ["/muutto-tampere-oulu", "/en/moving-tampere-oulu"],
  ["/muuttopalvelu-helsinki", "/en/moving-service-helsinki"],
  ["/muutto-espoo", "/en/moving-espoo"],
  ["/muutto-vantaa", "/en/moving-vantaa"],
  ["/muuttofirma-helsinki", "/en/moving-company-helsinki"],
  ["/huonekalukuljetus-helsinki", "/en/furniture-transport-helsinki"],
  ...[PRIVACY, TERMS, SERVICES, ...movingGuides].map((page) => [page.path, page.enPath] as const),
  ['/blog', '/en/blog'],
  ...blogArticles.filter((article) => article.published).map((article) => [`/blog/${article.slug}`, `/en/blog/${article.slug}`] as const),
] as const;

function canonicalPath(routePath: string) {
  return routePath === '/' || routePath.endsWith('/') ? routePath : routePath + '/';
}

function addHreflang(html: string, routePath: string) {
  const pair = languagePairs.find(([fiPath, enPath]) => routePath === fiPath || routePath === enPath);
  if (!pair || html.includes('hreflang="fi-FI"')) return html;

  const [fiPath, enPath] = pair;
  const fiUrl = origin + canonicalPath(fiPath);
  const enUrl = origin + canonicalPath(enPath);
  const links = [
    '<link rel="alternate" hreflang="fi-FI" href="' + fiUrl + '" />',
    '<link rel="alternate" hreflang="en-FI" href="' + enUrl + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + fiUrl + '" />',
  ].join(String.fromCharCode(10) + '    ');

  return html.replace('</head>', '    ' + links + String.fromCharCode(10) + '  </head>');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function setCanonicalHref(html: string, href: string) {
  const tagPattern = /<link\b(?=[^>]*\brel="canonical")[^>]*>/i;
  const tag = html.match(tagPattern)?.[0];
  const escapedHref = escapeHtml(href);

  if (!tag) {
    return html.replace(
      '</head>',
      '    <link rel="canonical" href="' + escapedHref + '" />\n  </head>'
    );
  }

  const hrefPattern = /\bhref="[^"]*"/i;
  const updatedTag = hrefPattern.test(tag)
    ? tag.replace(hrefPattern, () => 'href="' + escapedHref + '"')
    : tag.replace(/\/?>$/, (ending) => ' href="' + escapedHref + '"' + ending);

  return html.replace(tag, () => updatedTag);
}

function setMetaContent(
  html: string,
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagPattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}="${escapedKey}")[^>]*>`,
    'i'
  );
  const tag = html.match(tagPattern)?.[0];
  if (!tag) {
    const newTag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
    return html.replace('</head>', () => `    ${newTag}\n  </head>`);
  }
  const contentPattern = /\bcontent="[^"]*"/i;
  const updatedTag = contentPattern.test(tag)
    ? tag.replace(
        contentPattern,
        () => `content="${escapeHtml(content)}"`
      )
    : tag.replace(/\/?>$/, (ending) =>
        ` content="${escapeHtml(content)}"${ending}`
      );
  return html.replace(tag, () => updatedTag);
}

const routes = [
  {
    path: '/',
    title: 'Muutto ja kuljetus Tampere, Helsinki, Espoo, Vantaa | MoveX',
    description:
      'Muutto- ja kuljetuspalvelut Tampereella, Pirkanmaalla ja pääkaupunkiseudulla. Selkeät hinnat alkaen 50 €/h (sis. alv 25,5 %). Pyydä tarjous MoveX Logisticsilta.',
    canonical: `${origin}/`,
  },
  {
    path: '/blog',
    title: 'MoveX Logistics Blogi – Muutto- ja kuljetusoppaat',
    description:
      'Käytännöllisiä muutto- ja kuljetusoppaita Tampereelle, Pirkanmaalle ja koko Suomeen.',
    canonical: `${origin}/blog/`,
  },
  {
    path: '/en/blog',
    title: 'MoveX Logistics Blog – Moving & Transport Guides',
    description: 'Practical moving and transport guides for Tampere, Pirkanmaa and across Finland.',
    canonical: `${origin}/en/blog/`,
  },
  {
    path: '/blog/muutto-tampereella-tarkistuslista',
    title: 'Muutto Tampereella: käytännöllinen tarkistuslista | MoveX',
    description:
      'Käytännöllinen suomenkielinen opas muuttoon Tampereella: aikataulu, tavarat, pakkaaminen, kantaminen, palvelun valinta ja tarjouspyyntö – kaikki samasta tarkistuslistasta.',
    canonical: `${origin}/blog/muutto-tampereella-tarkistuslista/`,
  },
  {
    path: '/blog/muuttoapu-hinta-tampere',
    title: 'Muuttoapu Tampereella: hinnat ja hinnan muodostuminen | MoveX',
    description:
      'Muuttoavun hinta Tampereella riippuu kuljetusreitistä, tavaroiden määrästä ja kantoavusta. Vertaa MoveX Logisticsin tuntihintoja ja katso, mitä tarjouspyyntöön kannattaa kertoa.',
    canonical: `${origin}/blog/muuttoapu-hinta-tampere/`,
  },
  {
    path: '/blog/huonekalukuljetus-tampere',
    title: 'Huonekalukuljetus Tampereella: mitä kannattaa ilmoittaa? | MoveX',
    description:
      'Näin saat huonekalu- ja esinekuljetuksesta mahdollisimman tarkan arvion.',
    canonical: `${origin}/blog/huonekalukuljetus-tampere/`,
  },
  {
    path: '/blog/muutto-tampereelta-muualle-suomeen',
    title: 'Muutto Tampereelta muualle Suomeen: tarjouksen hinta | MoveX',
    description:
      'Yleiskatsaus asioihin, jotka vaikuttavat kaukomuuton kiinteään tarjoukseen.',
    canonical: `${origin}/blog/muutto-tampereelta-muualle-suomeen/`,
  },
  {
    path: '/pieni-muutto-tampere',
    title: 'Pieni muutto Tampere | MoveX Logistics',
    description:
      'Pieni muutto Tampereella: yksiö, opiskelijamuutto tai muutama huonekalu. Pakettiauto ja kuljettaja alkaen 50 €/h, alv sisältyy.',
    canonical: `${origin}/pieni-muutto-tampere/`,
  },
  {
    path: '/kuljetuspalvelu-tampere',
    title: 'Kuljetuspalvelu Tampere | MoveX Logistics',
    description:
      'Kuljetuspalvelu Tampereella: huonekalut, kodinkoneet, verkkokauppa- ja Tori.fi-noudot sekä pienkuljetukset. Pakettiauto ja kuljettaja alkaen 50 €/h.',
    canonical: `${origin}/kuljetuspalvelu-tampere/`,
  },
  {
    path: '/muuttopalvelu-tampere',
    title: 'Muuttopalvelu ja muuttoauto kuljettajalla Tampere | MoveX',
    description:
      'Muuttopalvelu Tampereella ja Pirkanmaalla: asunto- ja pienmuutot, pakettiauto ja kuljettaja tai 1–3 muuttomiestä. Alk. 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muuttopalvelu-tampere/`,
  },
  {
    path: '/muuttofirma-tampere',
    title: 'Muuttofirma Tampere ja Pirkanmaa | MoveX Logistics',
    description:
      'Muuttofirma Tampereella ja Pirkanmaalla: koti- ja pienyritysmuutot, muuttoapu ja kuljetukset. Pakettiauto + kuljettaja 50 €/h (sis. alv). Pyydä tarjous.',
    canonical: `${origin}/muuttofirma-tampere/`,
  },
  {
    path: '/huonekalukuljetus-tampere',
    title: 'Huonekalukuljetus Tampere | MoveX Logistics',
    description:
      'Huonekalukuljetus Tampereella: sohvat, sängyt, kodinkoneet ja Tori.fi-ostokset. Pakettiauto ja kuljettaja alkaen 50 €/h (sis. alv 25,5 %).',
    canonical: `${origin}/huonekalukuljetus-tampere/`,
  },

  {
    path: '/blog/opiskelijamuutto-tampere',
    title: 'Opiskelijamuutto Tampereella: hinta, pakkaus, muuttoapu | MoveX',
    description:
      'Suunnitteletko yksiön tai opiskelija-asunnon muuttoa Tampereella? Katso hinnat, pakkausvinkit ja milloin kannattaa ottaa kantoapua.',
    canonical: `${origin}/blog/opiskelijamuutto-tampere/`,
  },
  {
    path: '/blog/tori-ikea-kuljetus-tampere',
    title: 'Tori.fi- ja IKEA-kuljetus Tampereella: näin tilaat | MoveX',
    description:
      'Ostitko sohvan, sängyn tai pöydän Tori.fi:stä tai kaupasta? Näin suunnittelet huonekalun noudon ja kuljetuksen Tampereella.',
    canonical: `${origin}/blog/tori-ikea-kuljetus-tampere/`,
  },
  {
    path: '/blog/pakettiauto-kuljettajalla-tampere',
    title: 'Muuttoauto Tampereella kuljettajalla | MoveX Logistics',
    description:
      'Tarvitsetko muuttoauton Tampereella? MoveX tarjoaa pakettiauton ja kuljettajan 50 €/h (sis. alv 25,5 %). Katso palvelun sisältö ja pyydä tarjous.',
    canonical: `${origin}/blog/pakettiauto-kuljettajalla-tampere/`,
  },

  {
    path: '/en',
    title: 'Moving & Transport in Tampere, Helsinki, Espoo, Vantaa | MoveX',
    description: 'Moving and transport services in Tampere, Pirkanmaa and the Helsinki area, Finland. Clear hourly prices from €50 including Finnish VAT. Request a quote.',
    canonical: `${origin}/en/`,
  },
  {
    path: '/en/moving-service-tampere',
    title: 'Moving Service in Tampere & Pirkanmaa | MoveX Logistics',
    description: 'Moving service in Tampere and Pirkanmaa, Finland. Van and driver or 1–3 movers for local and long-distance moves. From €50/hour incl. VAT.',
    canonical: `${origin}/en/moving-service-tampere/`,
  },
  {
    path: '/en/moving-company-tampere',
    title: 'Moving Company in Tampere, Finland | MoveX Logistics',
    description: 'Moving company in Tampere and Pirkanmaa, Finland. Home and small business moves, van and driver from €50/hour incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-company-tampere/`,
  },
  {
    path: '/en/furniture-transport-tampere',
    title: 'Furniture Transport in Tampere | MoveX Logistics',
    description: 'Furniture transport in Tampere for sofas, beds, appliances and Tori.fi purchases. Van and driver from €50/hour, including Finnish VAT.',
    canonical: `${origin}/en/furniture-transport-tampere/`,
  },
  {
    path: '/en/small-move-tampere',
    title: 'Small Move in Tampere | MoveX Logistics',
    description: 'Small moves in Tampere: studio flats, student moves and a few items. Van and driver from €50/hour, Finnish VAT included.',
    canonical: `${origin}/en/small-move-tampere/`,
  },
  {
    path: '/muuttopalvelu-hinta-tampere',
    title: 'Muuttoapu ja muuttopalvelun hinta Tampere – hinnasto | MoveX',
    description: 'Muuttopalvelun hinta Tampereella alkaen 50 €/h. Vertaa selkeitä tuntihintoja, katso mistä muuton hinta muodostuu ja pyydä tarjous.',
    canonical: `${origin}/muuttopalvelu-hinta-tampere/`,
  },
  {
    path: '/en/transport-service-tampere',
    title: 'Transport Service in Tampere | MoveX Logistics',
    description: 'Transport service in Tampere and Pirkanmaa for furniture, appliances, store pickups and smaller loads. Van and driver from €50/hour incl. VAT.',
    canonical: `${origin}/en/transport-service-tampere/`,
  },
  {
    path: '/en/moving-cost-tampere',
    title: 'Moving Costs in Tampere, Finland | MoveX Logistics',
    description: 'Moving costs in Tampere, Finland: van and driver from €50/hour. Compare clear hourly rates, understand what affects the price and request a quote.',
    canonical: `${origin}/en/moving-cost-tampere/`,
  },
  {
    path: '/ikea-kuljetus-tampere',
    title: 'IKEA-kuljetus Tampere – nouto ja kotiinkuljetus | MoveX Logistics',
    description: 'IKEA-kuljetus Tampereella ja Pirkanmaalla: noudamme huonekalut ja paketit myymälästä tai noutopisteestä kotiisi. Pakettiauto + kuljettaja 50 €/h sis. alv.',
    canonical: `${origin}/ikea-kuljetus-tampere/`,
  },
  {
    path: '/en/ikea-delivery-tampere',
    title: 'IKEA Delivery in Tampere – Pickup & Home Delivery | MoveX',
    description: 'IKEA delivery in Tampere and Pirkanmaa: we collect your furniture and boxes from the store or pickup point and bring them home. Van and driver €50/h incl. VAT.',
    canonical: `${origin}/en/ikea-delivery-tampere/`,
  },
  {
    path: '/tori-nouto-tampere',
    title: 'Tori.fi- ja Marketplace-nouto Tampere | MoveX Logistics',
    description: 'Ostitko sohvan tai pesukoneen Tori.fi:stä tai Facebook Marketplacesta? Noudamme tavaran myyjältä ja tuomme sen kotiisi Tampereella ja Pirkanmaalla. 50 €/h sis. alv.',
    canonical: `${origin}/tori-nouto-tampere/`,
  },
  {
    path: '/en/marketplace-pickup-tampere',
    title: 'Tori.fi & Facebook Marketplace Pickup in Tampere | MoveX',
    description: 'Bought a sofa or washing machine on Tori.fi or Facebook Marketplace? We collect it from the seller and deliver it to your home in Tampere and Pirkanmaa. €50/h incl. VAT.',
    canonical: `${origin}/en/marketplace-pickup-tampere/`,
  },
  {
    path: '/kodinkonekuljetus-tampere',
    title: 'Kodinkonekuljetus Tampere – pesukone, jääkaappi, liesi | MoveX',
    description: 'Kodinkoneiden kuljetus Tampereella ja Pirkanmaalla: pesukoneet, jääkaapit, pakastimet ja liedet. Kantoapu saatavilla. 1 muuttomies + auto 75 €/h sis. alv.',
    canonical: `${origin}/kodinkonekuljetus-tampere/`,
  },
  {
    path: '/en/appliance-transport-tampere',
    title: 'Appliance Transport Tampere – Washing Machines & Fridges | MoveX',
    description: 'Appliance transport in Tampere and Pirkanmaa: washing machines, fridges, freezers and cookers. Carrying help available. 1 mover + van €75/h incl. VAT.',
    canonical: `${origin}/en/appliance-transport-tampere/`,
  },
  {
    path: '/opiskelijamuutto-tampere',
    title: 'Opiskelijamuutto Tampere – edullinen muuttoapu | MoveX Logistics',
    description: 'Opiskelijamuutto Tampereella: yksiö, soluhuone tai muutama huonekalu. Pakettiauto + kuljettaja 50 €/h sis. alv, kantoapu saatavilla. Pyydä tarjous.',
    canonical: `${origin}/opiskelijamuutto-tampere/`,
  },
  {
    path: '/en/student-move-tampere',
    title: 'Student Move in Tampere – Affordable Moving Help | MoveX',
    description: 'Student moves in Tampere: studio, shared flat room or a few pieces of furniture. Van + driver €50/h incl. VAT, carrying help available. Request a quote.',
    canonical: `${origin}/en/student-move-tampere/`,
  },
  {
    path: '/kaatopaikkakuljetus-tampere',
    title: 'Kaatopaikkakuljetus Tampere – huonekalujen poisvienti | MoveX',
    description: 'Viemme vanhat sohvat, tuolit, patjat ja muut tavarat jäteasemalle Tampereella ja Pirkanmaalla. Tuntihinta alkaen 50 €/h tai kiinteä hinta tarjouksella.',
    canonical: `${origin}/kaatopaikkakuljetus-tampere/`,
  },
  {
    path: '/en/junk-removal-tampere',
    title: 'Junk Removal in Tampere – Old Furniture Taken Away | MoveX',
    description: 'We take old sofas, chairs, mattresses and other items to the waste station in Tampere and Pirkanmaa. Hourly from €50/h or a fixed price by quote.',
    canonical: `${origin}/en/junk-removal-tampere/`,
  },
  {
    path: '/edullinen-muuttopalvelu-tampere',
    title: 'Edullinen muuttopalvelu Tampere – halpa muutto 50 €/h | MoveX',
    description: 'Etsitkö edullista tai halpaa muuttofirmaa Tampereelta? MoveX: pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h (sis. alv). Selkeät hinnat, kiinteä tarjous pyynnöstä.',
    canonical: `${origin}/edullinen-muuttopalvelu-tampere/`,
  },
  {
    path: '/en/cheap-movers-tampere',
    title: 'Cheap Movers in Tampere – Affordable Moving from €50/h | MoveX',
    description: 'Looking for cheap, affordable movers in Tampere? MoveX: van + driver €50/h, mover + van €75/h incl. VAT. Clear prices online and fixed quotes on request.',
    canonical: `${origin}/en/cheap-movers-tampere/`,
  },
  {
    path: '/edullinen-kuljetus-tampere',
    title: 'Edullinen kuljetus Tampere – halpa kuljetus alk. 50 €/h | MoveX',
    description: 'Halpa ja nopea kuljetus Tampereella: huonekalut, kodinkoneet, IKEA-, Tori.fi- ja Marketplace-noudot. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous WhatsAppilla.',
    canonical: `${origin}/edullinen-kuljetus-tampere/`,
  },
  {
    path: '/en/cheap-transport-tampere',
    title: 'Cheap Transport & Delivery in Tampere from €50/h | MoveX',
    description: 'Cheap and quick transport in Tampere: furniture, appliances, IKEA, Tori.fi and Marketplace pickups. Van + driver €50/h incl. VAT. Ask for a quote on WhatsApp.',
    canonical: `${origin}/en/cheap-transport-tampere/`,
  },
  {
    path: '/muutto-nokia',
    title: 'Muutto Nokia – muuttofirma ja kuljetukset Nokialla | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Nokialla. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-nokia/`,
  },
  {
    path: '/en/moving-nokia',
    title: 'Moving in Nokia – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Nokia, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-nokia/`,
  },
  {
    path: '/muutto-ylojarvi',
    title: 'Muutto Ylöjärvi – muuttofirma ja kuljetukset Ylöjärvellä | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Ylöjärvellä. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-ylojarvi/`,
  },
  {
    path: '/en/moving-ylojarvi',
    title: 'Moving in Ylöjärvi – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Ylöjärvi, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-ylojarvi/`,
  },
  {
    path: '/muutto-pirkkala',
    title: 'Muutto Pirkkala – muuttofirma ja kuljetukset Pirkkalassa | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Pirkkalassa. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-pirkkala/`,
  },
  {
    path: '/en/moving-pirkkala',
    title: 'Moving in Pirkkala – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Pirkkala, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-pirkkala/`,
  },
  {
    path: '/muutto-lempaala',
    title: 'Muutto Lempäälä – muuttofirma ja kuljetukset Lempäälässä | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Lempäälässä. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-lempaala/`,
  },
  {
    path: '/en/moving-lempaala',
    title: 'Moving in Lempäälä – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Lempäälä, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-lempaala/`,
  },
  {
    path: '/muutto-kangasala',
    title: 'Muutto Kangasala – muuttofirma ja kuljetukset Kangasalla | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Kangasalla. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-kangasala/`,
  },
  {
    path: '/en/moving-kangasala',
    title: 'Moving in Kangasala – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Kangasala, Pirkanmaa. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-kangasala/`,
  },
  {
    path: '/muutto-hervanta',
    title: 'Muutto Hervanta – muuttofirma ja kuljetukset Hervannassa | MoveX',
    description: 'Muutot, huonekalukuljetukset sekä IKEA- ja Tori.fi-noudot Hervannassa. Pakettiauto + kuljettaja 50 €/h sis. alv. Pyydä tarjous.',
    canonical: `${origin}/muutto-hervanta/`,
  },
  {
    path: '/en/moving-hervanta',
    title: 'Moving in Hervanta – Movers & Transport | MoveX Logistics',
    description: 'Moves, furniture transport and IKEA and Tori.fi pickups in Hervanta, Tampere. Van + driver €50/h incl. VAT. Request a quote.',
    canonical: `${origin}/en/moving-hervanta/`,
  },
  {
    path: "/muuttopalvelu-pirkanmaa",
    title: "Muuttopalvelu Pirkanmaa – muutot koko Pirkanmaalla | MoveX",
    description: "Muuttopalvelu Pirkanmaalla: Tampere, Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala, Valkeakoski, Sastamala ja muut kunnat. Alkaen 50 €/h sis. alv. Pyydä tarjous.",
    canonical: `${origin}/muuttopalvelu-pirkanmaa/`,
  },
  {
    path: "/en/moving-service-pirkanmaa",
    title: "Moving Service in Pirkanmaa, Finland | MoveX Logistics",
    description: "Moving service across Pirkanmaa: Tampere, Nokia, Ylöjärvi, Pirkkala, Lempäälä, Kangasala, Valkeakoski, Sastamala and more. From €50/h incl. VAT.",
    canonical: `${origin}/en/moving-service-pirkanmaa/`,
  },
  {
    path: "/muuttofirma-pirkanmaa",
    title: "Muuttofirma Pirkanmaa – edullinen muuttofirma Tampereelta | MoveX",
    description: "Etsitkö muuttofirmaa Pirkanmaalta? MoveX Logistics: selkeät tuntihinnat 50–125 €/h sis. alv, kiinteät tarjoukset, palvelu joka päivä klo 7–21. Pyydä tarjous.",
    canonical: `${origin}/muuttofirma-pirkanmaa/`,
  },
  {
    path: "/en/moving-company-pirkanmaa",
    title: "Moving Company in Pirkanmaa | MoveX Logistics",
    description: "Looking for a moving company in Pirkanmaa? MoveX Logistics: clear hourly rates €50–125/h incl. VAT, fixed quotes, open every day 7am–9pm.",
    canonical: `${origin}/en/moving-company-pirkanmaa/`,
  },
  {
    path: "/muuttoapu-tampere",
    title: "Muuttoapu Tampere – kantoapu ja muuttoauto kuljettajalla | MoveX",
    description: "Muuttoapu Tampereella: muuttoauto kuljettajalla 50 €/h tai kantoapu 1–3 muuttomiehellä 75–125 €/h (sis. alv). Myös pienet muutot ja yksittäiset huonekalut.",
    canonical: `${origin}/muuttoapu-tampere/`,
  },
  {
    path: "/en/moving-help-tampere",
    title: "Moving Help in Tampere – Movers & Van | MoveX Logistics",
    description: "Moving help in Tampere: van with driver €50/h or 1–3 movers €75–125/h (incl. VAT). Small moves and single furniture items too.",
    canonical: `${origin}/en/moving-help-tampere/`,
  },
  {
    path: "/muuttomiehet-tampere",
    title: "Muuttomiehet Tampere – 1–3 muuttomiestä ja pakettiauto | MoveX",
    description: "Muuttomiehet Tampereella: 1 muuttomies + auto 75 €/h, 2 muuttomiestä 100 €/h, 3 muuttomiestä 125 €/h (sis. alv). Kokeneet kantajat, huolellinen sidonta.",
    canonical: `${origin}/muuttomiehet-tampere/`,
  },
  {
    path: "/en/movers-tampere",
    title: "Movers in Tampere – 1–3 Movers with a Van | MoveX Logistics",
    description: "Movers in Tampere: 1 mover + van €75/h, 2 movers €100/h, 3 movers €125/h (incl. VAT). Experienced carriers, careful strapping.",
    canonical: `${origin}/en/movers-tampere/`,
  },
  {
    path: "/muutto-tampere-helsinki",
    title: "Muutto Tampere–Helsinki – muuttopalvelu, kiinteä hinta | MoveX",
    description: "Muutto Tampereelta Helsinkiin tai Helsingistä Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.",
    canonical: `${origin}/muutto-tampere-helsinki/`,
  },
  {
    path: "/en/moving-tampere-helsinki",
    title: "Moving Tampere–Helsinki – Fixed-Price Moving Service | MoveX",
    description: "Moving from Tampere to Helsinki or from Helsinki to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day.",
    canonical: `${origin}/en/moving-tampere-helsinki/`,
  },
  {
    path: "/muutto-tampere-turku",
    title: "Muutto Tampere–Turku – muuttopalvelu kiinteällä hinnalla | MoveX",
    description: "Muutto Tampereelta Turkuun tai Turusta Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.",
    canonical: `${origin}/muutto-tampere-turku/`,
  },
  {
    path: "/en/moving-tampere-turku",
    title: "Moving Tampere–Turku – Fixed-Price Moving Service | MoveX",
    description: "Moving from Tampere to Turku or from Turku to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day.",
    canonical: `${origin}/en/moving-tampere-turku/`,
  },
  {
    path: "/muutto-tampere-oulu",
    title: "Muutto Tampere–Oulu – muuttopalvelu kiinteällä hinnalla | MoveX",
    description: "Muutto Tampereelta Ouluun tai Oulusta Tampereelle kiinteällä hinnalla. Pakettiauto, kuljettaja ja tarvittaessa muuttomiehet. Pyydä tarjous – vastaamme yleensä samana päivänä.",
    canonical: `${origin}/muutto-tampere-oulu/`,
  },
  {
    path: "/en/moving-tampere-oulu",
    title: "Moving Tampere–Oulu – Fixed-Price Moving Service | MoveX",
    description: "Moving from Tampere to Oulu or from Oulu to Tampere at a fixed price. Van, driver and movers if needed. Request a quote – we usually reply the same day.",
    canonical: `${origin}/en/moving-tampere-oulu/`,
  },
  {
    path: "/muuttopalvelu-helsinki",
    title: "Muuttopalvelu Helsinki – muuttofirma ja kuljetukset | MoveX",
    description: "Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Helsingissä. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.",
    canonical: `${origin}/muuttopalvelu-helsinki/`,
  },
  {
    path: "/en/moving-service-helsinki",
    title: "Moving Service Helsinki – Movers & Van with Driver | MoveX",
    description: "Moves, furniture transport, IKEA and Tori.fi pickups in Helsinki. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.",
    canonical: `${origin}/en/moving-service-helsinki/`,
  },
  {
    path: "/muutto-espoo",
    title: "Muuttopalvelu Espoo – muuttofirma ja kuljetukset Espoossa | MoveX",
    description: "Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Espoossa. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.",
    canonical: `${origin}/muutto-espoo/`,
  },
  {
    path: "/en/moving-espoo",
    title: "Moving Service Espoo – Movers & Van with Driver | MoveX Logistics",
    description: "Moves, furniture transport, IKEA and Tori.fi pickups in Espoo. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.",
    canonical: `${origin}/en/moving-espoo/`,
  },
  {
    path: "/muutto-vantaa",
    title: "Muuttopalvelu Vantaa – muuttofirma ja kuljetukset | MoveX",
    description: "Muutot, huonekalukuljetukset, IKEA- ja Tori.fi-noudot Vantaalla. Pakettiauto + kuljettaja 50 €/h, muuttomies + auto 75 €/h sis. alv. Nopeat ajat – pyydä tarjous.",
    canonical: `${origin}/muutto-vantaa/`,
  },
  {
    path: "/en/moving-vantaa",
    title: "Moving Service Vantaa – Movers & Van with Driver | MoveX",
    description: "Moves, furniture transport, IKEA and Tori.fi pickups in Vantaa. Van + driver €50/h, mover + van €75/h incl. VAT. Fast availability – request a quote.",
    canonical: `${origin}/en/moving-vantaa/`,
  },
  {
    path: "/muuttofirma-helsinki",
    title: "Muuttofirma Helsinki, Espoo, Vantaa – edullinen muutto | MoveX",
    description: "Edullinen muuttofirma pääkaupunkiseudulla: muuttomiehet ja pakettiauto Helsingissä, Espoossa ja Vantaalla. Alk. 50 €/h sis. alv, myös kiinteä hinta. Pyydä tarjous.",
    canonical: `${origin}/muuttofirma-helsinki/`,
  },
  {
    path: "/en/moving-company-helsinki",
    title: "Moving Company Helsinki, Espoo & Vantaa – Movers & Van | MoveX",
    description: "Affordable moving company in the Helsinki region: movers and a van in Helsinki, Espoo and Vantaa. From €50/h incl. VAT, fixed prices available. Request a quote.",
    canonical: `${origin}/en/moving-company-helsinki/`,
  },
  {
    path: "/huonekalukuljetus-helsinki",
    title: "Huonekalukuljetus Helsinki, Espoo, Vantaa – IKEA ja Tori | MoveX",
    description: "Sohvan, sängyn, kaapin tai kodinkoneen kuljetus pääkaupunkiseudulla. IKEA-, Tori.fi- ja Marketplace-noudot. Pakettiauto + kuljettaja 50 €/h sis. alv.",
    canonical: `${origin}/huonekalukuljetus-helsinki/`,
  },
  {
    path: "/en/furniture-transport-helsinki",
    title: "Furniture Transport Helsinki, Espoo & Vantaa – IKEA, Tori | MoveX",
    description: "Sofa, bed, wardrobe or appliance transport in the Helsinki region. IKEA, Tori.fi and Marketplace pickups. Van + driver €50/h incl. VAT.",
    canonical: `${origin}/en/furniture-transport-helsinki/`,
  },
  ...[PRIVACY, TERMS, SERVICES, ...movingGuides].flatMap((page) => (['fi', 'en'] as const).map((lang) => {
    const path = lang === 'en' ? page.enPath : page.path;
    return { path, title: page.title[lang], description: page.description[lang], canonical: `${origin}${path}/` };
  })),
  ...blogArticles.filter((article) => article.published).map((article) => ({
    path: `/en/blog/${article.slug}`,
    title: article.seoTitle.en,
    description: article.excerpt.en,
    canonical: `${origin}/en/blog/${article.slug}/`,
  })),
];

export function prerenderPlugin() {
  return {
    name: 'prerender',
    apply: 'build' as const,
    closeBundle: async () => {
      const tmpFile = path.resolve(__dirname, 'dist/.server-entry.mjs');

      await esbuildBuild({
        entryPoints: [path.resolve(__dirname, 'src/entry-server.tsx')],
        bundle: true,
        outfile: tmpFile,
        format: 'esm',
        platform: 'neutral',
        jsx: 'automatic',
        logLevel: 'silent',
        alias: { '@': path.resolve(__dirname, 'src') },
        define: {
          'process.env.NODE_ENV': '"production"',
          'import.meta.env.VITE_SUPABASE_URL': '""',
          'import.meta.env.VITE_SUPABASE_ANON_KEY': '""',
        },
        external: [
          'react',
          'react-dom',
          'react-dom/server',
          'lucide-react',
          '@supabase/supabase-js',
        ],
      });

      const mod = await import(`file://${tmpFile}`);
      const template = fs.readFileSync(
        path.resolve(__dirname, 'dist/index.html'),
        'utf-8'
      );

      for (const route of routes) {
        const appHtml = mod.render(route.path);
        const routeLanguage = route.path === '/en' || route.path.startsWith('/en/') ? 'en' : 'fi';
        const routeTemplate = template.replace(
          /<html\b([^>]*\blang=")[^"]*"/i,
          (_match, prefix: string) => `<html${prefix}${routeLanguage}"`
        );
        const htmlLanguage = routeTemplate.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1];
        if (htmlLanguage !== routeLanguage) {
          throw new Error('Incorrect or missing HTML language for ' + route.path + ': ' + (htmlLanguage ?? 'missing'));
        }
        let html = routeTemplate.replace(
          '<div id="root"></div>',
          () =>
            `<div id="root" data-prerendered-path="${escapeHtml(route.path)}">${appHtml}</div>`
        );

        html = html.replace(
          /<title>.*?<\/title>/s,
          () => `<title>${escapeHtml(route.title)}</title>`
        );
        // Always ensure SEO tags exist; don't rely on the base template containing them.
        html = setMetaContent(html, 'name', 'description', route.description);
        html = setCanonicalHref(html, route.canonical);
        html = setMetaContent(html, 'property', 'og:title', route.title);
        html = setMetaContent(
          html,
          'property',
          'og:description',
          route.description
        );
        html = setMetaContent(html, 'property', 'og:url', route.canonical);
        html = setMetaContent(html, 'name', 'twitter:title', route.title);
        html = setMetaContent(
          html,
          'name',
          'twitter:description',
          route.description
        );
        html = html.replace(
          /<meta name="robots" content="[^"]*"/,
          '<meta name="robots" content="index, follow"'
        );

        const headEnd = html.indexOf('</head>');
        const renderedHead = headEnd >= 0 ? html.slice(0, headEnd) : html;
        const hasDescription = /<meta\b(?=[^>]*\bname="description")[^>]*\bcontent="[^"]+"/i.test(renderedHead);
        const canonicalMatch = renderedHead.match(/<link\b(?=[^>]*\brel="canonical")[^>]*\bhref="([^"]+)"/i);
        if (!hasDescription || !canonicalMatch || canonicalMatch[1] !== route.canonical) {
          throw new Error('Missing or incorrect SEO metadata for ' + route.path + ': description=' + hasDescription + ', canonical=' + (canonicalMatch?.[1] ?? 'missing'));
        }

        const outPath =
          route.path === '/'
            ? path.resolve(__dirname, 'dist/index.html')
            : path.resolve(__dirname, `dist${route.path}/index.html`);

        html = addHreflang(html, route.path);

        // Cloudflare rewrites mailto links to /cdn-cgi/l/email-protection, which
        // crawlers see as a broken (404) link on every page. These comments opt out.
        html = html.replace(
          /<a\b[^>]*\bhref="mailto:[^>]*>[\s\S]*?<\/a>/g,
          (link) => `<!--email_off-->${link}<!--/email_off-->`
        );

        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, html);

        const wordCount = appHtml
          .replace(/<[^>]+>/g, ' ')
          .trim()
          .split(/\s+/).length;
        console.log(`  prerendered ${route.path} (${wordCount} words)`);
      }

      fs.rmSync(tmpFile, { force: true });
    },
  };
}
