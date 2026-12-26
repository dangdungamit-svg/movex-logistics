import { useEffect, useState } from 'react';
import { useLanguage, getWhatsAppLink } from '@/i18n/LanguageContext';
import { COMPANY } from '@/i18n/translations';

// The one bottom bar for phones. Where the page has the form, it stays away while the form is on screen,
// so it never covers the form's buttons.
export default function MobileContactBar({ formHere = false }: { formHere?: boolean }) {
  const { lang, t } = useLanguage();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const form = document.getElementById('contact');
    if (!form) { setOn(true); return; }
    const o = new IntersectionObserver(([e]) => setOn(!e.isIntersecting));
    o.observe(form);
    return () => o.disconnect();
  }, []);

  return (
    <nav className={`mx sb-dock${on ? ' on' : ''}`} aria-label={lang === 'fi' ? 'Pikavalinnat' : 'Quick actions'}>
      <a className="mx-btn mx-gray" href={COMPANY.phoneHref}>{t.mobileBar.call}</a>
      <a className="mx-btn mx-wa" href={getWhatsAppLink(lang)} target="_blank" rel="noopener noreferrer">{t.mobileBar.whatsapp}</a>
      <a className="mx-btn mx-or" href={formHere ? '#contact' : lang === 'en' ? '/en/#contact' : '/#contact'}>{t.nav.getQuote}</a>
    </nav>
  );
}
