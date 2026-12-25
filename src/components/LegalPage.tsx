import { useEffect } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { LEGAL_UPDATED, legalPath, type LegalPage as Page } from '@/i18n/legal';
import { setHreflangLinks } from '@/lib/seo';

export default function LegalPage({ page }: { page: Page }) {
  const { lang } = useLanguage();
  useEffect(() => {
    document.title = page.title[lang];
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description[lang]);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://movexlogistics.fi${legalPath(page, lang)}`);
    setHreflangLinks(page.path, page.enPath);
  }, [page, lang]);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-32 text-slate-700 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">{page.h1[lang]}</h1>
      <p className="mt-2 text-sm text-slate-500">{lang === 'fi' ? 'Päivitetty' : 'Updated'} {LEGAL_UPDATED}</p>
      {page.sections[lang].map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="font-display text-xl font-semibold text-slate-900">{s.heading}</h2>
          {s.paragraphs?.map((p) => <p key={p} className="mt-3 leading-relaxed">{p}</p>)}
          {s.list && <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
        </section>
      ))}
    </main>
  );
}
