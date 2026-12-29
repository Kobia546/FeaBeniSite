-- Catégorisation du calendrier général MC2G
ALTER TABLE public.church_events
ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Événement spécial';

ALTER TABLE public.church_events
DROP CONSTRAINT IF EXISTS church_events_category_check;

ALTER TABLE public.church_events
ADD CONSTRAINT church_events_category_check
CHECK (category IN ('Culte','Conférence','Formation','Prière','Événement spécial'));

CREATE INDEX IF NOT EXISTS church_events_category_public_date_idx
ON public.church_events (category, starts_at)
WHERE published = true;
