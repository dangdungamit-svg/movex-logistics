import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { translations, type Language, type Translation } from './translations';

interface LanguageContextValue {
  lang: Language;
  t: Translation;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

// Put the address of the same page in the other language in the address bar, so the page can be
// shared and bookmarked. No reload: anything already typed in the form stays.
function showLanguageUrl(lang: Language) {
  if (typeof document === 'undefined' || window.location.pathname.startsWith('/admin')) return;
  const href = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}-FI"]`)?.href;
  if (!href) return;
  const path = new URL(href).pathname;
  if (path !== window.location.pathname) window.history.replaceState(window.history.state, '', path + window.location.search + window.location.hash);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => typeof window !== 'undefined' && (window.location.pathname === '/en' || window.location.pathname.startsWith('/en/')) ? 'en' : 'fi');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Language) => {
    showLanguageUrl(l);
    setLangState(l);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = l;
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'fi' ? 'en' : 'fi';
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next;
      }
      return next;
    });
  }, []);

  return (
    <LanguageContext.Provider
      value={{ lang, t: translations[lang] as Translation, setLang, toggleLang }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx)
    throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export function trackContactConversion() {
  const gtag = typeof window === 'undefined' ? undefined : (window as Window & {
    gtag?: (command: string, eventName: string, params: { send_to: string }) => void;
  }).gtag;
  if (typeof gtag === 'function') {
    gtag('event', 'conversion', {
      'send_to': 'AW-18477461376/lOT-CI_d0I8dEIDf3upE'
    });
  }
}

export function getWhatsAppLink(lang: Language) {
  const msg =
    lang === 'fi'
      ? encodeURIComponent(
          'Hei MoveX Logistics, haluaisin pyytää tarjouksen kuljetuksesta/muutosta.\n\nNouto: \nMääränpää: \nToivottu päivä: \nPalvelu: \nLisätiedot: '
        )
      : encodeURIComponent(
          'Hello MoveX Logistics, I would like to request a quote for transport/moving.\n\nPickup: \nDestination: \nPreferred date: \nService needed: \nDetails: '
        );
  return `https://wa.me/358413286939?text=${msg}`;
}

export function getEmailLink(lang: Language) {
  const subject =
    lang === 'fi'
      ? 'MoveX Logistics – Tarjouspyyntö'
      : 'MoveX Logistics – Quote Request';
  const body =
    lang === 'fi'
      ? 'Hei,\n\nhaluaisin pyytää tarjousta seuraavalle työlle:\n\nNouto: \nMääränpää: \nToivottu päivä: \nPalvelu: \nTavaran määrä: \nRaskaat tai erikoisesineet: \n\nYstävällisin terveisin,'
      : 'Hello,\n\nI would like to request a quote for the following job:\n\nPickup: \nDestination: \nPreferred date: \nType of transport/move: \nApproximate amount of goods: \nAny heavy or special items: \n\nBest regards,';
  return `mailto:info@movexlogistics.fi?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
