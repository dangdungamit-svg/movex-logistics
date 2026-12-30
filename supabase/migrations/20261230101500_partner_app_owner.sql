-- The owner sees every city and can do jobs himself. His row has no login (user_id stays NULL),
-- so partner_busy_times() leaves it out and the booking form works exactly as before.
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS owner boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS partners_one_owner ON public.partners (owner) WHERE owner;
ALTER TABLE public.partners DROP CONSTRAINT IF EXISTS partners_area_check;
ALTER TABLE public.partners ADD CONSTRAINT partners_area_check CHECK (area IN ('capital', 'tampere', 'oulu', 'jyvaskyla', 'turku'));
ALTER TABLE public.partner_jobs ADD COLUMN IF NOT EXISTS customer_rate numeric(8, 2) CHECK (customer_rate > 0); -- a partner never sees this
ALTER TABLE public.partner_jobs ADD COLUMN IF NOT EXISTS km integer CHECK (km BETWEEN 1 AND 2000000);           -- the owner's odometer after the job
INSERT INTO public.partners (name, email, area, auto_send, owner) VALUES ('Amit', 'dangdung.amit@gmail.com', 'tampere', false, true) ON CONFLICT (email) DO NOTHING;
