-- Which page of the website a booking or quote request was sent from.
-- Kept apart from quote_requests, so a problem here can never stop a booking.
CREATE TABLE public.booking_sources (
  quote_id uuid PRIMARY KEY REFERENCES public.quote_requests (id) ON DELETE CASCADE,
  page text NOT NULL CHECK (char_length(page) BETWEEN 1 AND 200),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.booking_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.booking_sources FROM anon, authenticated;
GRANT INSERT, SELECT ON TABLE public.booking_sources TO service_role;
GRANT SELECT ON TABLE public.booking_sources TO authenticated;

CREATE POLICY "Admins can read booking sources"
  ON public.booking_sources FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
