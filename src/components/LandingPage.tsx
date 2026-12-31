import { useEffect } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppLink, useLanguage } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';
import { landingPages, getLocalizedPath, type LandingPage as LandingPageData } from '@/i18n/landing';
import { movingGuides, nationwide } from '@/i18n/movingGuides';
import { guideForService } from '@/i18n/pageLinks';
import { REVIEWS, REVIEWS_URL } from '@/lib/reviews';
import { setHreflangLinks } from '@/lib/seo';
import { submitQuote } from '@/lib/submitQuote';
import SmartBooking from '@/components/SmartBooking';

const guidePaths = new Set(movingGuides.map((guide) => guide.path));
const isRoute = (path: string) => path.startsWith('/muutto-tampere-');
const capitalCity = (path: string) => path.match(/-(helsinki|espoo|vantaa)$/)?.[1];

function related(page: LandingPageData, other: LandingPageData) {
  const a = page.path, b = other.path;
  if (a === b) return false;
  // Preserve links between existing pages. Only add guides relevant to this service or route.
  if (!guidePaths.has(a) && !guidePaths.has(b)) return true;
  if (a === nationwide.path || b === nationwide.path) {
    const target = a === nationwide.path ? b : a;
    return isRoute(target) || target === '/muuttopalvelu-tampere';
  }
  if (capitalCity(a) && capitalCity(a) === capitalCity(b)) return true;
  if (isRoute(a) || isRoute(b)) {
    const otherPath = isRoute(a) ? b : a;
    return otherPath === '/muuttopalvelu-tampere' || (isRoute(otherPath) && !!capitalCity(a) && !!capitalCity(b));
  }
  return a.replace(/-[^-]+$/, '') === b.replace(/-[^-]+$/, '');
}

const origin = 'https://movexlogistics.fi';

function canonicalUrl(path: string) {
  return `${origin}${path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`}`;
}
// On these pages customers mostly move one or two things, so the form starts with "Single item".
const SINGLE_ITEM = /^\/(huonekalukuljetus|ikea|tori|kodinkone)/;
const PRESET = { n: 0 };
const textLinkClass =
  'font-semibold text-slate-700 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2';

// Keep client metadata updates aligned with setMetaContent in vite-prerender-plugin.ts.
function updateMetaContent(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  let meta = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

export default function LandingPage({ page }: { page: LandingPageData }) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    document.title = page.title[lang];
    updateMetaContent('name', 'description', page.description[lang]);
    updateMetaContent('property', 'og:title', page.title[lang]);
    updateMetaContent('property', 'og:description', page.description[lang]);
    const currentCanonical = window.location.pathname.startsWith('/en') ? `https://movexlogistics.fi${window.location.pathname.replace(/\/+$/, '')}/` : canonicalUrl(page.path);
    updateMetaContent('property', 'og:url', currentCanonical);
    updateMetaContent('name', 'twitter:title', page.title[lang]);
    updateMetaContent('name', 'twitter:description', page.description[lang]);
    const canonical = document.querySelector('link[rel="canonical"]') ?? document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', currentCanonical);
    if (!canonical.parentElement) document.head.appendChild(canonical);
    setHreflangLinks(page.path, getLocalizedPath(page.path, 'en'));
  }, [page, lang]);

  const faq = page.faq[lang];
  const relatedPages = landingPages.filter((other) => related(page, other));
  const guide = guideForService(page.path, lang);
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.h1[lang],
      description: page.description[lang],
      url: window.location.pathname.startsWith('/en') ? `https://movexlogistics.fi${window.location.pathname.replace(/\/+$/, '')}/` : canonicalUrl(page.path),
      provider: { '@id': `${origin}/#business` },
      areaServed: page.areas ?? ['Tampere', 'Pirkanmaa', 'Nokia', 'Ylöjärvi', 'Pirkkala', 'Lempäälä', 'Kangasala', 'Helsinki', 'Espoo', 'Vantaa'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 pb-20 pt-10 lg:pt-14">
      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold leading-tight text-slate-900 sm:text-5xl">{page.h1[lang]}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{page.intro[lang]}</p>
        <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-slate-700 hover:underline">
          <span aria-hidden="true" className="tracking-wide text-amber-600">★★★★★</span>{lang === 'fi' ? '20 viiden tähden arvostelua Googlessa' : '20 five-star reviews on Google'}
        </a>
        <div id="contact" className="mx sb-anchor sb-inpage"><SmartBooking lang={lang} preset={PRESET} what={SINGLE_ITEM.test(page.path) ? 1 : 0} onSubmit={submitQuote} /></div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <a href={getWhatsAppLink(lang)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-slate-950">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a href={COMPANY.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-300">
            <Phone className="h-4 w-4" /> {COMPANY.phone}
          </a>
        </div>
        <section aria-labelledby="customer-reviews" className="mt-10 rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
          <h2 id="customer-reviews" className="text-lg font-bold text-slate-900">{lang === 'fi' ? 'Asiakkaiden sanoin' : 'What customers say'}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {REVIEWS.slice(0, 3).map(([quote, who]) => (
              <blockquote key={who} className="text-base leading-relaxed text-slate-700">“{quote}”<cite className="mt-1 block text-sm not-italic text-slate-600">{who}</cite></blockquote>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">
            {lang === 'fi' ? 'Arvostelut on poimittu Google-profiilistamme. Emme erikseen varmista, että kirjoittajat ovat asiakkaitamme. ' : 'These reviews are from our Google profile. We do not separately verify that the writers are our customers. '}
            <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className={textLinkClass}>{lang === 'fi' ? 'Lue kaikki arvostelut' : 'Read all reviews'}</a>
          </p>
        </section>
        <div className="mt-10 space-y-9">
          {page.sections[lang].map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-2xl font-bold text-slate-900">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-slate-600">{p}</p>
              ))}
            </section>
          ))}
          <section>
            <h2 className="font-display text-2xl font-bold text-slate-900">{lang === 'fi' ? 'Usein kysyttyä' : 'FAQ'}</h2>
            <div className="mt-3 space-y-4">
              {faq.map((f) => (
                <div key={f.q}>
                  <h3 className="font-semibold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-base leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
          <section aria-labelledby="related-services">
            <h2 id="related-services" className="font-display text-2xl font-bold text-slate-900">
              {t.services.relatedTitle}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {relatedPages.map((relatedPage) => (
                <li key={relatedPage.path}>
                  <a href={getLocalizedPath(relatedPage.path, lang)} className={textLinkClass}>
                    {relatedPage.navLabel[lang]}
                  </a>
                </li>
              ))}
              {guide && <li><a href={guide.href} className={textLinkClass}>{guide.label}</a></li>}
            </ul>
          </section>
        </div>
        <p className="mt-10 text-sm font-semibold">
          <a href={lang === "en" ? "/en/#pricing" : "/#pricing"} className={`mr-5 ${textLinkClass}`}>{t.nav.pricing}</a>
          <a href={lang === "en" ? "/en/#services" : "/#services"} className={`mr-5 ${textLinkClass}`}>{t.nav.services}</a>
          <a href={lang === "en" ? "/en/blog/" : "/blog/"} className={textLinkClass}>{t.nav.blog}</a>
        </p>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </main>
  );
}
