-- Migration autonome : création de la bibliothèque puis ajout des catégories
-- Peut être exécutée même si church_replays.sql n'a pas encore été appliquée.

CREATE TABLE IF NOT EXISTS public.church_replays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 180),
  description text,
  youtube_video_id text NOT NULL CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.church_replays
ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Prédication';

ALTER TABLE public.church_replays
DROP CONSTRAINT IF EXISTS church_replays_category_check;

ALTER TABLE public.church_replays
ADD CONSTRAINT church_replays_category_check
CHECK (category IN ('Prédication','Culte','Enseignement','Témoignage','Prière'));

CREATE INDEX IF NOT EXISTS church_replays_published_idx
ON public.church_replays (published, published_at DESC);

CREATE INDEX IF NOT EXISTS church_replays_category_published_idx
ON public.church_replays (category, published, published_at DESC);

ALTER TABLE public.church_replays ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.church_replays TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.church_replays TO authenticated;

DROP POLICY IF EXISTS "Public and managers read MC2G replays" ON public.church_replays;
CREATE POLICY "Public and managers read MC2G replays"
ON public.church_replays FOR SELECT TO anon, authenticated
USING (published = true OR public.mc2g_has_role(ARRAY['admin', 'content_manager']));

DROP POLICY IF EXISTS "MC2G managers manage replays" ON public.church_replays;
CREATE POLICY "MC2G managers manage replays"
ON public.church_replays FOR ALL TO authenticated
USING (public.mc2g_has_role(ARRAY['admin', 'content_manager']))
WITH CHECK (public.mc2g_has_role(ARRAY['admin', 'content_manager']));
