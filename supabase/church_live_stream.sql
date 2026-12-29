-- Configuration du direct et des rediffusions MC2G
CREATE TABLE IF NOT EXISTS public.church_live_stream (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  enabled boolean NOT NULL DEFAULT false,
  youtube_video_id text,
  title text NOT NULL DEFAULT 'Culte en direct MC2G',
  description text,
  scheduled_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

ALTER TABLE public.church_live_stream ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.church_live_stream TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.church_live_stream TO authenticated;

DROP POLICY IF EXISTS "Public can view enabled MC2G stream" ON public.church_live_stream;
CREATE POLICY "Public can view enabled MC2G stream"
ON public.church_live_stream FOR SELECT TO anon, authenticated
USING (enabled = true OR scheduled_at IS NOT NULL OR public.mc2g_has_role(ARRAY['admin', 'content_manager']));

DROP POLICY IF EXISTS "MC2G managers manage stream" ON public.church_live_stream;
CREATE POLICY "MC2G managers manage stream"
ON public.church_live_stream FOR ALL TO authenticated
USING (public.mc2g_has_role(ARRAY['admin', 'content_manager']))
WITH CHECK (public.mc2g_has_role(ARRAY['admin', 'content_manager']));

INSERT INTO public.church_live_stream (id, enabled, title)
VALUES (true, false, 'Culte en direct MC2G')
ON CONFLICT (id) DO NOTHING;
