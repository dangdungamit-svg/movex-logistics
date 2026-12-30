-- Partner app: the partner's business ID, which papers have arrived, and when they accepted the partner terms.
-- terms_version says which text was accepted (TERMS in public/partner/app.js, TERMS_VERSION in partner-app/index.ts).
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS business_id text CHECK (business_id ~ '^[0-9]{7}-[0-9]$');
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS traficom_ok boolean NOT NULL DEFAULT false;
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS insurance_ok boolean NOT NULL DEFAULT false;
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS terms_at timestamptz;
ALTER TABLE public.partners ADD COLUMN IF NOT EXISTS terms_version integer;
