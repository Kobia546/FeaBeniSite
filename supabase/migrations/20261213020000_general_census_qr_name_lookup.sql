-- Recherche nominative minimale et enregistrement d'un passage pour une personne déjà recensée.
create or replace function public.mc2g_find_general_census_person(p_full_name text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public
as $$
declare
  v_name text := lower(regexp_replace(trim(coalesce(p_full_name,'')), '\s+', ' ', 'g'));
  v_count integer;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 160 then raise exception 'Nom complet invalide'; end if;
  select count(*) into v_count from public.general_census
  where lower(regexp_replace(trim(full_name), '\s+', ' ', 'g')) = v_name;
  if v_count = 0 then return jsonb_build_object('status','not_found'); end if;
  if v_count > 1 then return jsonb_build_object('status','ambiguous'); end if;
  return jsonb_build_object('status','found');
end;
$$;

drop function if exists public.mc2g_register_existing_census_attendance(uuid,text,text);
create or replace function public.mc2g_register_existing_census_attendance(
  p_full_name text, p_attendance_reason text, p_detail text default null
)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public
as $$
declare
  v_name text := lower(regexp_replace(trim(coalesce(p_full_name,'')), '\s+', ' ', 'g'));
  v_person_id uuid;
  v_count integer;
  v_attendance_id uuid;
  v_detail text := nullif(trim(coalesce(p_detail,'')), '');
begin
  if char_length(v_name) < 2 or char_length(v_name) > 160 then raise exception 'Nom complet invalide'; end if;
  if p_attendance_reason not in ('culte','programme','formation','seminaire','rendez_vous_prophete') then raise exception 'Motif invalide'; end if;
  if p_attendance_reason in ('programme','formation','seminaire') and v_detail is null then raise exception 'Une précision est obligatoire pour ce motif'; end if;
  if p_attendance_reason in ('culte','rendez_vous_prophete') then v_detail := null; end if;
  select count(*), (array_agg(id order by created_at asc))[1] into v_count, v_person_id
  from public.general_census
  where lower(regexp_replace(trim(full_name), '\s+', ' ', 'g')) = v_name;
  if v_count = 0 then raise exception 'Fiche de recensement introuvable'; end if;
  if v_count > 1 then raise exception 'Plusieurs fiches portent ce nom. Adressez-vous à l’accueil.'; end if;
  perform 1 from public.general_census where id = v_person_id for update;
  insert into public.general_census_attendance(person_id,attendance_reason,detail)
  values (v_person_id,p_attendance_reason,v_detail) returning id into v_attendance_id;
  update public.general_census set last_visit_at = now() where id = v_person_id;
  return jsonb_build_object('attendance_id',v_attendance_id);
end;
$$;

revoke all on function public.mc2g_find_general_census_person(text) from public;
revoke all on function public.mc2g_register_existing_census_attendance(text,text,text) from public;
grant execute on function public.mc2g_find_general_census_person(text) to anon, authenticated;
grant execute on function public.mc2g_register_existing_census_attendance(text,text,text) to anon, authenticated;
