-- MC2G: suppression définitive des modules Nouveaux visiteurs et Accompagnement pastoral
-- Cette migration supprime aussi les données collectées dans ces deux modules.
DROP TABLE IF EXISTS public.church_visitors CASCADE;
DROP TABLE IF EXISTS public.church_pastoral_requests CASCADE;
NOTIFY pgrst, 'reload schema';
