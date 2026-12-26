import { useEffect } from 'react';
import { LanguageProvider, useLanguage } from '@/i18n/LanguageContext';
import Header from '@/components/Header';
import HomePage from '@/components/HomePage';
import Footer from '@/components/Footer';
import MobileContactBar from '@/components/MobileContactBar';
import BlogPage from '@/components/Blog';
import Admin from '@/components/Admin';
import LandingPage from '@/components/LandingPage';
import LegalPage from '@/components/LegalPage';
import ServicesPage from '@/components/ServicesPage';
import { getLandingPage } from '@/i18n/landing';
import { getLegalPage } from '@/i18n/legal';
import { SERVICES } from '@/i18n/servicesPage';
import { setHreflangLinks } from '@/lib/seo';
import { count } from '@/lib/analytics';
import '@/smart.css';

function setHomepageMetadata(lang: 'fi' | 'en') {
  const title = lang === 'fi'
    ? 'Muutto ja kuljetus Tampere, Helsinki, Espoo, Vantaa | MoveX'
    : 'Moving & Transport in Tampere, Helsinki, Espoo, Vantaa | MoveX';
  const description = lang === 'fi'
    ? 'Muutto- ja kuljetuspalvelut Tampereella, Pirkanmaalla ja pääkaupunkiseudulla. Selkeät hinnat alkaen 50 €/h (sis. alv 25,5 %). Pyydä tarjous MoveX Logisticsilta.'
    : 'Moving and transport services in Tampere, Pirkanmaa and the Helsinki area, Finland. Clear hourly prices from €50 including Finnish VAT. Request a quote.';
  document.title = title;
  const descTag = document.querySelector('meta[name="description"]');
  descTag?.setAttribute('content', description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
  const canonical = document.querySelector('link[rel="canonical"]') ?? document.createElement('link');
  canonical.setAttribute('rel', 'canonical');
  canonical.setAttribute('href', window.location.pathname.startsWith('/en') ? 'https://movexlogistics.fi/en/' : 'https://movexlogistics.fi/');
  if (!canonical.parentElement) document.head.appendChild(canonical);
  setHreflangLinks('/', '/en/');
  const robots = document.querySelector('meta[name="robots"]') ?? document.createElement('meta');
  robots.setAttribute('name', 'robots');
  robots.setAttribute('content', 'index, follow');
  if (!robots.parentElement) document.head.appendChild(robots);
}

function AppContent() {
  const { lang } = useLanguage();
  const rawPathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const isEnglishRoute = rawPathname === '/en' || rawPathname.startsWith('/en/');
  const pathname = isEnglishRoute ? (rawPathname.replace(/^\/en(?=\/|$)/, '') || '/') : rawPathname;
  const isAdmin = pathname === '/admin' || pathname === '/admin/login';
  const isBlog = pathname.startsWith('/blog');
  const landing = getLandingPage(rawPathname) ?? getLandingPage(pathname);
  const legal = getLegalPage(rawPathname);
  const allServices = rawPathname === SERVICES.path || rawPathname === SERVICES.enPath;
  useEffect(() => {
    if (!isBlog && !isAdmin && !landing && !legal && !allServices) setHomepageMetadata(isEnglishRoute ? 'en' : lang);
  }, [isAdmin, isBlog, landing, legal, allServices, lang]);
  useEffect(() => {
    if (!isAdmin) return;
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, nofollow');
    document.querySelector('link[rel="canonical"]')?.remove();
  }, [isAdmin]);

  useEffect(() => {
    if (isBlog || isAdmin || landing || legal || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    document.getElementById(id)?.scrollIntoView();
  }, [isAdmin, isBlog, landing, legal]);
  useEffect(() => {
    if (isAdmin) return;
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.('a')?.getAttribute('href') ?? '';
      if (href.startsWith('https://wa.me/')) count('whatsapp');
      else if (href.startsWith('tel:')) count('call');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [isAdmin]);
  if (isAdmin) return <Admin loginOnly={pathname === '/admin/login'} />;

  return (
    <div className="min-h-screen bg-white">
      <Header formHere={!!landing} />
      {legal ? <LegalPage page={legal} /> : allServices ? <ServicesPage /> : landing ? <LandingPage page={landing} /> : isBlog ? <BlogPage /> : <main><HomePage /></main>}
      <div className="sb-foot"><Footer /></div>
      <MobileContactBar formHere={!!landing} />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
