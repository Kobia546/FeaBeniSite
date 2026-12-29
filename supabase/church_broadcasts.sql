-- Calendrier des diffusions MC2G
CREATE TABLE IF NOT EXISTS public.church_broadcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 180),
  description text,
  category text NOT NULL DEFAULT 'Culte' CHECK (category IN ('Culte','Enseignement','Prière','Événement spécial')),
  scheduled_at timestamptz NOT NULL,
  youtube_video_id text CHECK (youtube_video_id IS NULL OR youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','completed','cancelled')),
  published boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_broadcasts_schedule_idx
ON public.church_broadcasts (published, scheduled_at ASC);
ALTER TABLE public.church_broadcasts ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.church_broadcasts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.church_broadcasts TO authenticated;
DROP POLICY IF EXISTS "Public and managers read MC2G broadcasts" ON public.church_broadcasts;
CREATE POLICY "Public and managers read MC2G broadcasts"
ON public.church_broadcasts FOR SELECT TO anon, authenticated
USING (published = true OR public.mc2g_has_role(ARRAY['admin','content_manager']));
DROP POLICY IF EXISTS "MC2G managers manage broadcasts" ON public.church_broadcasts;
CREATE POLICY "MC2G managers manage broadcasts"
ON public.church_broadcasts FOR ALL TO authenticated
USING (public.mc2g_has_role(ARRAY['admin','content_manager']))
WITH CHECK (public.mc2g_has_role(ARRAY['admin','content_manager']));
