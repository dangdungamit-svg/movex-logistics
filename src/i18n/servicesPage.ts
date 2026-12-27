import { localMoves, nationwide, routesFromTampere } from './movingGuides';
import type { Lang } from './landing';

// The one page that lists every service and town page, so the homepage and the footer stay short.
export const SERVICES = {
  path: '/palvelut',
  enPath: '/en/services',
  title: { fi: 'Kaikki muutto- ja kuljetuspalvelut ja alueet | MoveX', en: 'All Moving Services and Areas | MoveX Logistics' } as Record<Lang, string>,
  description: {
    fi: 'MoveX Logisticsin kaikki muutto- ja kuljetuspalvelut sekä kaupungit ja alueet yhdellä sivulla. Hinnat alkaen 50 €/h, sis. alv 25,5 %.',
    en: 'All MoveX Logistics moving and transport services, cities and areas on one page. Prices from €50/h, Finnish VAT included.',
  } as Record<Lang, string>,
  h1: { fi: 'Kaikki palvelut ja alueet', en: 'All services and areas' } as Record<Lang, string>,
};
export const servicesPath = (lang: Lang) => `${lang === 'en' ? SERVICES.enPath : SERVICES.path}/`;

export const SERVICE_GROUPS: { name: Record<Lang, string>; paths: string[] }[] = [
  { name: { fi: 'Muutot', en: 'Moves' }, paths: ['/muuttopalvelu-tampere', '/muuttofirma-tampere', '/pieni-muutto-tampere', '/opiskelijamuutto-tampere', '/muuttoapu-tampere', '/muuttomiehet-tampere', '/edullinen-muuttopalvelu-tampere', '/muuttopalvelu-hinta-tampere'] },
  { name: { fi: 'Kuljetukset ja noudot', en: 'Transport and pickups' }, paths: ['/huonekalukuljetus-tampere', '/huonekalukuljetus-helsinki', '/ikea-kuljetus-tampere', '/tori-nouto-tampere', '/kodinkonekuljetus-tampere', '/kaatopaikkakuljetus-tampere', '/kuljetuspalvelu-tampere', '/edullinen-kuljetus-tampere'] },
  { name: { fi: 'Pirkanmaa', en: 'Tampere region' }, paths: ['/muutto-hervanta', '/muutto-pirkkala', '/muutto-nokia', '/muutto-ylojarvi', '/muutto-lempaala', '/muutto-kangasala', '/muuttopalvelu-pirkanmaa', '/muuttofirma-pirkanmaa'] },
  { name: { fi: 'Pääkaupunkiseutu', en: 'Helsinki region' }, paths: ['/muuttopalvelu-helsinki', '/muutto-espoo', '/muutto-vantaa', '/muuttofirma-helsinki'] },
  { name: { fi: 'Opiskelijamuutot ja edulliset muutot pääkaupunkiseudulla', en: 'Student and affordable moves in the Helsinki region' }, paths: localMoves.map((page) => page.path) },
  { name: { fi: 'Muutot kaupungista toiseen', en: 'Moves from one city to another' }, paths: [nationwide.path, '/muutto-tampere-helsinki', '/muutto-tampere-turku', '/muutto-tampere-oulu', ...routesFromTampere.map((page) => page.path)] },
];
