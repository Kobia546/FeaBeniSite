-- Préférences de rappels internes pour les événements MC2G
CREATE TABLE IF NOT EXISTS public.event_reminder_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.church_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT event_reminder_preferences_unique UNIQUE(event_id,user_id)
);
CREATE INDEX IF NOT EXISTS event_reminder_preferences_user_idx
ON public.event_reminder_preferences(user_id,enabled);
ALTER TABLE public.event_reminder_preferences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.event_reminder_preferences FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.event_reminder_preferences TO authenticated;
DROP POLICY IF EXISTS "membre gère ses rappels" ON public.event_reminder_preferences;
CREATE POLICY "membre gère ses rappels" ON public.event_reminder_preferences
FOR ALL TO authenticated
USING (user_id=(SELECT auth.uid()))
WITH CHECK (user_id=(SELECT auth.uid()));
