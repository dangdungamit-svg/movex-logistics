declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackContactConversion() {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(new CustomEvent('movex:contact-conversion'));
  window.gtag?.('event', 'generate_lead');
}

// Counts how far visitors get, as a plain number per step. No cookie, no ID and nothing the customer typed is sent.
export type CountName = 'step2' | 'step3' | 'step4' | 'sent-quote' | 'sent-booking' | 'sent-pay' | 'send-failed' | 'whatsapp' | 'call';
export function count(name: CountName) {
  try { navigator.sendBeacon?.(`/api/e/${name}`); } catch { /* counting must never disturb the page */ }
}
