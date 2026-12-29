-- Every 2 minutes: new website bookings go to the partner app, and unanswered jobs raise an alert.
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('partner-app-tick', '*/2 * * * *', $$
  SELECT net.http_post(
    url := 'https://engxpijppqnlzlxxztjc.supabase.co/functions/v1/partner-app',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (SELECT value FROM public.partner_private WHERE key = 'cron')),
    body := '{"do":"tick"}'::jsonb, timeout_milliseconds := 30000);
$$);
SELECT cron.schedule('partner-app-tidy', '17 3 * * *', $$ DELETE FROM cron.job_run_details WHERE end_time < now() - interval '7 days'; $$);
