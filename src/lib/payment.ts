import { supabase } from '@/lib/supabase';

const KEY = 'movex-paying';

// Remember which booking is being paid, so the page can ask about it when Stripe sends the customer back.
export function goToCheckout(url: string) {
  try {
    const id = new URL(url).searchParams.get('client_reference_id');
    if (id) localStorage.setItem(KEY, id);
  } catch { /* Storage can be blocked. The page then only says that the payment is being checked. */ }
  window.location.href = url;
}

// True only when Stripe has confirmed the payment to our server. Stripe can take a few seconds, so ask several times.
export async function isPaymentConfirmed(cancelled: () => boolean): Promise<boolean> {
  let id: string | null = null;
  try { id = localStorage.getItem(KEY); } catch { return false; }
  if (!id || !supabase) return false;
  for (let n = 0; n < 6 && !cancelled(); n++) {
    if (n) await new Promise((r) => setTimeout(r, 2500));
    const { data } = await supabase.functions.invoke('payment-status', { body: { id } });
    if (data?.paid === true) return true;
  }
  return false;
}
