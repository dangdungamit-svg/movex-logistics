-- The stripe-webhook Edge Function (service role) could not update paid bookings: these grants were missing.
GRANT SELECT, UPDATE ON TABLE public.quote_requests TO service_role;
