import { supabase } from '@/lib/supabase';
import { trackContactConversion } from '@/lib/analytics';
import { goToCheckout } from '@/lib/payment';

// Sends the booking form. Used by the homepage and by every service and town page.
export async function submitQuote(body: Record<string, unknown>) {
  if (!supabase) throw new Error('not configured');
  const { data, error } = await supabase.functions.invoke('submit-quote', { body });
  if (error || data?.success !== true) throw new Error('not saved');
  trackContactConversion();
  if (typeof data.checkout_url === 'string' && data.checkout_url.startsWith('https://buy.stripe.com/')) goToCheckout(data.checkout_url);
}
