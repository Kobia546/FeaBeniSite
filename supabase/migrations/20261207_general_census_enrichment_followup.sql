-- Évolution du recensement général MC2G : coordonnées enrichies et suivi visiteurs
alter table public.general_census
  add column if not exists departments text[] not null default '{}',
  add column if not exists birth_date date,
  add column if not exists email text,
  add column if not exists wants_contact boolean not null default false,
  add column if not exists follow_up_status text not null default 'not_applicable'
    check (follow_up_status in ('not_applicable','to_contact','contacted','returned','became_member')),
  add column if not exists follow_up_notes text,
  add column if not exists first_visit_at timestamptz,
  add column if not exists last_visit_at timestamptz;

create index if not exists general_census_follow_up_idx
  on public.general_census(follow_up_status, created_at desc);
create index if not exists general_census_birth_date_idx
  on public.general_census(birth_date)
  where birth_date is not null;

-- Initialiser les dates de première et dernière présence depuis l'historique existant.
update public.general_census p
set first_visit_at = coalesce(p.first_visit_at, x.first_visit),
    last_visit_at = coalesce(p.last_visit_at, x.last_visit),
    follow_up_status = case
      when p.category = 'visitor' and p.follow_up_status = 'not_applicable' then
        case when x.visit_count > 1 then 'returned' else 'to_contact' end
      else p.follow_up_status
    end
from (
  select person_id, min(created_at) as first_visit, max(created_at) as last_visit,
         count(*)::integer as visit_count
  from public.general_census_attendance
  group by person_id
) x
where x.person_id = p.id;

-- Retirer l'ancienne signature à 7 paramètres pour éviter toute ambiguïté RPC.
drop function if exists public.mc2g_register_general_census(text,text,text,text,text,text,text);

-- Formulaire public enrichi. L'identité est recherchée par téléphone normalisé,
-- sinon par nom + résidence. Chaque soumission crée toujours un passage distinct.
create or replace function public.mc2g_register_general_census(
  p_full_name text,
  p_category text,
  p_department text,
  p_residence text,
  p_phone text,
  p_attendance_reason text,
  p_detail text default null,
  p_departments text[] default '{}',
  p_birth_date date default null,
  p_email text default null,
  p_wants_contact boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_person_id uuid;
  v_attendance_id uuid;
  v_phone text := nullif(regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g'), '');
  v_name text := lower(regexp_replace(trim(coalesce(p_full_name,'')), '\\s+', ' ', 'g'));
  v_residence text := lower(regexp_replace(trim(coalesce(p_residence,'')), '\\s+', ' ', 'g'));
  v_detail text := nullif(trim(coalesce(p_detail,'')), '');
  v_departments text[] := coalesce(p_departments, '{}');
  v_department text := nullif(trim(coalesce(p_department,'')), '');
  v_email text := nullif(lower(trim(coalesce(p_email,''))), '');
  v_is_new boolean := false;
begin
  if char_length(trim(coalesce(p_full_name,''))) not between 2 and 160 then
    raise exception 'Nom complet invalide';
  end if;
  if p_category not in ('member','visitor','passing') then
    raise exception 'Catégorie invalide';
  end if;
  if p_attendance_reason not in ('culte','programme','formation','seminaire','rendez_vous_prophete') then
    raise exception 'Motif invalide';
  end if;
  if p_attendance_reason in ('programme','formation','seminaire') and v_detail is null then
    raise exception 'Une précision est obligatoire pour ce motif';
  end if;
  if p_attendance_reason in ('culte','rendez_vous_prophete') then v_detail := null; end if;
  if p_category <> 'member' and (nullif(trim(coalesce(p_residence,'')),'') is null or v_phone is null) then
    raise exception 'Téléphone et résidence obligatoires pour les non-membres';
  end if;

  if p_category <> 'member' then
    v_departments := '{}'; v_department := null;
  elsif cardinality(v_departments) > 0 then
    v_department := v_departments[1];
  elsif v_department is not null then
    v_departments := array[v_department];
  end if;

  if v_phone is not null then
    perform pg_advisory_xact_lock(hashtextextended('phone:' || v_phone, 0));
    select id into v_person_id from public.general_census
    where regexp_replace(coalesce(phone,''), '[^0-9]', '', 'g') = v_phone
    order by created_at asc limit 1;
  elsif v_residence <> '' then
    perform pg_advisory_xact_lock(hashtextextended('identity:' || v_name || ':' || v_residence, 0));
    select id into v_person_id from public.general_census
    where lower(regexp_replace(trim(full_name), '\\s+', ' ', 'g')) = v_name
      and lower(regexp_replace(trim(coalesce(residence,'')), '\\s+', ' ', 'g')) = v_residence
    order by created_at asc limit 1;
  end if;

  if v_person_id is null then
    insert into public.general_census (
      full_name, category, department, departments, residence, phone, birth_date,
      email, attendance_reason, detail, wants_contact, follow_up_status,
      first_visit_at, last_visit_at
    ) values (
      trim(p_full_name), p_category, v_department, v_departments,
      nullif(trim(coalesce(p_residence,'')), ''), nullif(trim(coalesce(p_phone,'')), ''),
      p_birth_date, v_email, p_attendance_reason, v_detail,
      coalesce(p_wants_contact,false),
      case when p_category = 'visitor' and coalesce(p_wants_contact,false) then 'to_contact'
           when p_category = 'visitor' then 'not_applicable' else 'not_applicable' end,
      now(), now()
    ) returning id into v_person_id;
    v_is_new := true;
  else
    update public.general_census
    set category = case when p_category = 'member' then 'member' else category end,
        department = coalesce(v_department, department),
        departments = case when cardinality(v_departments)>0 then v_departments else departments end,
        residence = coalesce(nullif(trim(coalesce(p_residence,'')), ''), residence),
        phone = coalesce(nullif(trim(coalesce(p_phone,'')), ''), phone),
        birth_date = coalesce(p_birth_date, birth_date),
        email = coalesce(v_email, email),
        wants_contact = wants_contact or coalesce(p_wants_contact,false),
        follow_up_status = case
          when p_category = 'member' then 'became_member'
          when category = 'visitor' and follow_up_status in ('not_applicable','to_contact') and p_wants_contact then 'to_contact'
          else follow_up_status end,
        first_visit_at = coalesce(first_visit_at, now()),
        last_visit_at = now()
    where id = v_person_id;
  end if;

  insert into public.general_census_attendance(person_id, attendance_reason, detail)
  values (v_person_id, p_attendance_reason, v_detail)
  returning id into v_attendance_id;

  return jsonb_build_object('person_id',v_person_id,'attendance_id',v_attendance_id,'person_created',v_is_new);
end;
$$;

revoke all on function public.mc2g_register_general_census(text,text,text,text,text,text,text,text[],date,text,boolean) from public;
grant execute on function public.mc2g_register_general_census(text,text,text,text,text,text,text,text[],date,text,boolean) to anon, authenticated;
