-- 23 hours, because the job below runs hourly and the privacy policy promises
-- that location points are gone within 24. created_at is the server's clock, in
-- case the phone's runs ahead.
CREATE OR REPLACE FUNCTION public.cleanup_old_location_points()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM location_points
  WHERE LEAST(recorded_at, created_at) < NOW() - INTERVAL '23 hours';
END;
$$;

-- cron.schedule upserts by job name, so re-running this migration is safe.
SELECT cron.schedule(
  'location-cleanup',
  '0 * * * *',
  $cron$SELECT public.cleanup_old_location_points(), public.expire_old_location_sessions()$cron$
);
