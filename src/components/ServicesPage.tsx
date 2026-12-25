import { useEffect } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { getLandingPage, getLocalizedPath } from '@/i18n/landing';
import { SERVICES, SERVICE_GROUPS, servicesPath } from '@/i18n/servicesPage';
import { setHreflangLinks } from '@/lib/seo';

export default function ServicesPage() {
  const { lang, t } = useLanguage();
  const fi = lang === 'fi';
  useEffect(() => {
    document.title = SERVICES.title[lang];
    document.querySelector('meta[name="description"]')?.setAttribute('content', SERVICES.description[lang]);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://movexlogistics.fi${servicesPath(lang)}`);
    setHreflangLinks(SERVICES.path, SERVICES.enPath);
  }, [lang]);

  return (
    <main className="mx sb-all"><div className="mx-wrap">
      <h1>{SERVICES.h1[lang]}</h1>
      <p className="mx-lead">{fi ? 'Etkö löydä kaupunkiasi tai palveluasi? Kysy meiltä.' : 'Don’t see your city or service? Ask us.'}</p>
      {SERVICE_GROUPS.map((g) => (
        <section key={g.name.en}>
          <h2>{g.name[lang]}</h2>
          <div className="mx-areas">{g.paths.map((path) => <a key={path} href={getLocalizedPath(path, lang)}>{getLandingPage(path)?.navLabel[lang]}</a>)}</div>
        </section>
      ))}
      <a className="mx-btn mx-or" href={fi ? '/#contact' : '/en/#contact'}>{t.nav.getQuote}</a>
      <p className="sb-credit">{fi ? 'Taustavideot: Pexels. Säätiedot: Ilmatieteen laitos, avoin data (CC BY 4.0).' : 'Background videos: Pexels. Weather data: Finnish Meteorological Institute open data (CC BY 4.0).'}</p>
    </div></main>
  );
}
