-- Website bookings from the last 48 hours that ask for an exact time, so the form can keep that time closed
-- until the job is in the calendar. Read only by the free-times function, which sends out times and nothing else.
CREATE OR REPLACE FUNCTION public.recent_booking_holds()
RETURNS TABLE (day text, "time" text, pickup text, destination text, items text, message text, movers integer, phone text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT to_char(q.preferred_date, 'YYYY-MM-DD'), q.preferred_time, q.pickup_location, q.destination, q.large_items, q.message, q.number_of_movers::integer, q.phone
  FROM public.quote_requests q
  WHERE q.number_of_movers IS NOT NULL
    AND q.preferred_time ~ '^[0-2][0-9]:[0-5][0-9]$'
    AND q.preferred_date >= current_date
    AND q.created_at > now() - interval '48 hours'
    AND q.status NOT IN ('cancelled', 'completed');
$$;

REVOKE ALL ON FUNCTION public.recent_booking_holds() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recent_booking_holds() TO service_role;
