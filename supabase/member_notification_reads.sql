-- État de lecture individuel des notifications MC2G
CREATE TABLE IF NOT EXISTS public.member_notification_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_key text NOT NULL CHECK (char_length(notification_key) BETWEEN 3 AND 200),
  read_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT member_notification_reads_unique UNIQUE(user_id,notification_key)
);
CREATE INDEX IF NOT EXISTS member_notification_reads_user_idx
ON public.member_notification_reads(user_id,read_at DESC);
ALTER TABLE public.member_notification_reads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.member_notification_reads FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.member_notification_reads TO authenticated;
DROP POLICY IF EXISTS "membre gère ses lectures" ON public.member_notification_reads;
CREATE POLICY "membre gère ses lectures" ON public.member_notification_reads
FOR ALL TO authenticated
USING (user_id=(SELECT auth.uid()))
WITH CHECK (user_id=(SELECT auth.uid()));
