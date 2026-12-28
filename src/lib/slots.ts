import { supabase } from '@/lib/supabase';
import type { Area, Busy } from '../../supabase/functions/_shared/jobtime';

export * from '../../supabase/functions/_shared/jobtime';
export type AreaBusy = Partial<Record<Area, Record<string, Busy>>>;

// Made-up times, only for the preview.
const DEMO: AreaBusy | null = import.meta.env?.VITE_SLOT_DEMO ? { tampere: { '2027-01-20': [[600, 720]] } } : null;

/** Times already taken, per area and day. If they cannot be read, nothing is closed: an order must never be lost to this. */
export async function loadBusy(): Promise<AreaBusy> {
  if (DEMO || !supabase) return DEMO ?? {};
  try {
    const slow = new Promise<null>((r) => setTimeout(() => r(null), 5000));
    const got = await Promise.race([supabase.functions.invoke('free-times', { body: {} }), slow]);
    return got?.data?.busy && typeof got.data.busy === 'object' ? got.data.busy : {};
  } catch { return {}; }
}
