-- Start times of website bookings from the last 24 hours, so two customers cannot take the same time
-- before the first one is in the calendar. Used only by Edge Functions (service role).
CREATE OR REPLACE FUNCTION public.recent_booking_times()
RETURNS TABLE (day text, "time" text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT to_char(q.preferred_date, 'YYYY-MM-DD'), q.preferred_time
  FROM public.quote_requests q
  WHERE q.number_of_movers IS NOT NULL
    AND q.preferred_time ~ '^[0-2][0-9]:[0-5][0-9]$'
    AND q.preferred_date >= current_date
    AND q.created_at > now() - interval '24 hours'
    AND q.status NOT IN ('cancelled', 'completed');
$$;

REVOKE ALL ON FUNCTION public.recent_booking_times() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recent_booking_times() TO service_role;
