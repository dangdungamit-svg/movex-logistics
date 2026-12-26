import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';

// The one header for every page: home, service and town pages, blog and legal pages.
// formHere: the page has its own booking form, so the quote button goes there and not to the homepage.
export default function Header({ formHere = false }: { formHere?: boolean }) {
  const { lang, t, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const fi = lang === 'fi';
  const home = fi ? '/' : '/en/';
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    [t.nav.services, `${home}#service-list`],
    [t.nav.pricing, `${home}#pricing`],
    [t.nav.howItWorks, `${home}#how-it-works`],
    [t.nav.faq, `${home}#faq`],
    [t.nav.blog, `${home}blog/`],
  ];

  return (
    <header className="mx mx-head">
      <div className="mx-wrap">
        <a className="mx-logo" translate="no" href={home} aria-label="MoveX Logistics"><span>Move<b>X</b><i> Logistics</i></span></a>
        <nav className="mx-headlinks" aria-label={fi ? 'Päävalikko' : 'Main menu'}>
          {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <a className="mx-tel" href={COMPANY.phoneHref} aria-label={`${fi ? 'Soita' : 'Call'} ${COMPANY.phone}`}><Phone aria-hidden="true" /><span>{COMPANY.phone}</span></a>
        <div className="mx-lang" role="group" aria-label={fi ? 'Kieli' : 'Language'}>
          <button type="button" translate="no" className={fi ? 'on' : ''} aria-pressed={fi} onClick={() => setLang('fi')}>FI</button>
          <button type="button" translate="no" className={!fi ? 'on' : ''} aria-pressed={!fi} onClick={() => setLang('en')}>EN</button>
        </div>
        <a className="mx-btn mx-or mx-hq" href={formHere ? '#contact' : `${home}#contact`}>{t.nav.getQuote}</a>
        <button type="button" className="mx-burger" aria-label={fi ? 'Valikko' : 'Menu'} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav id="site-menu" className="mx-menu" hidden={!open} aria-label={fi ? 'Mobiilivalikko' : 'Mobile menu'}>
        <div className="mx-wrap">
          {links.map(([label, href]) => <a key={href} href={href} onClick={close}>{label}</a>)}
          <a className="mx-btn mx-or" href={formHere ? '#contact' : `${home}#contact`} onClick={close}>{t.nav.getQuote}</a>
        </div>
      </nav>
    </header>
  );
}
