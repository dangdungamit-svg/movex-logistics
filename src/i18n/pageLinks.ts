import { blogArticles } from './blog';
import { getLocalizedPath, landingPages, type Lang } from './landing';
import { PRIVACY, TERMS } from './legal';
import { SERVICES } from './servicesPage';

// Which service page each blog guide belongs to. Used for links in both directions.
const GUIDE_SERVICE: Record<string, string> = {
  'muutto-tampereella-tarkistuslista': '/muuttopalvelu-tampere',
  'huonekalukuljetus-tampere': '/huonekalukuljetus-tampere',
  'muutto-tampereelta-muualle-suomeen': '/kaukomuutto-tampere',
  'muuttoapu-hinta-tampere': '/muuttopalvelu-hinta-tampere',
  'opiskelijamuutto-tampere': '/opiskelijamuutto-tampere',
  'tori-ikea-kuljetus-tampere': '/tori-nouto-tampere',
  'pakettiauto-kuljettajalla-tampere': '/kuljetuspalvelu-tampere',
};

export function serviceForGuide(slug: string, lang: Lang) {
  const page = landingPages.find((p) => p.path === GUIDE_SERVICE[slug]);
  return page && { href: getLocalizedPath(page.path, lang), label: page.navLabel[lang] };
}

export function guideForService(path: string, lang: Lang) {
  const article = blogArticles.find((a) => a.published && GUIDE_SERVICE[a.slug] === path);
  return article && { href: `${lang === 'en' ? '/en' : ''}/blog/${article.slug}/`, label: article.title[lang] };
}

const trim = (path: string) => path.replace(/\/+$/, '') || '/';

// The same page in the other language, as a normal link that search engines can follow.
export function otherLanguagePath(pathname: string, lang: Lang) {
  const path = trim(pathname);
  if (lang === 'fi') {
    if (path === '/') return '/en/';
    if (/^\/blog(\/|$)/.test(path)) return `/en${path}/`;
    const single = [SERVICES, PRIVACY, TERMS].find((p) => p.path === path);
    if (single) return `${single.enPath}/`;
    return landingPages.some((p) => p.path === path) ? getLocalizedPath(path, 'en') : '/en/';
  }
  if (/^\/en\/blog(\/|$)/.test(path)) return `${path.slice(3)}/`;
  const single = [SERVICES, PRIVACY, TERMS].find((p) => p.enPath === path);
  if (single) return `${single.path}/`;
  const page = landingPages.find((p) => trim(getLocalizedPath(p.path, 'en')) === path);
  return page ? getLocalizedPath(page.path, 'fi') : '/';
}
