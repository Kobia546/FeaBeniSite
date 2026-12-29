-- Statuts détaillés du recensement général MC2G
alter table public.general_census
  drop constraint if exists general_census_category_check;
alter table public.general_census
  add constraint general_census_category_check
  check (category in ('member','visitor','passing','new_convert','new_visitor','regular_visitor','responsible','pastor'));

drop function if exists public.mc2g_register_general_census(text,text,text,text,text,text,text,text[],date,text,boolean);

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
returns jsonb language plpgsql security definer set search_path = public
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
  v_internal boolean := p_category in ('member','responsible','pastor');
begin
  if char_length(trim(coalesce(p_full_name,''))) not between 2 and 160 then
    raise exception 'Nom complet invalide';
  end if;
  if p_category not in ('member','visitor','passing','new_convert','new_visitor','regular_visitor','responsible','pastor') then
    raise exception 'Statut MC2G invalide';
  end if;
  if p_attendance_reason not in ('culte','programme','formation','seminaire','rendez_vous_prophete') then
    raise exception 'Motif invalide';
  end if;
  if p_attendance_reason in ('programme','formation','seminaire') and v_detail is null then
    raise exception 'Une précision est obligatoire pour ce motif';
  end if;
  if p_attendance_reason in ('culte','rendez_vous_prophete') then v_detail := null; end if;
  if not v_internal and (nullif(trim(coalesce(p_residence,'')),'') is null or v_phone is null) then
    raise exception 'Téléphone et résidence obligatoires';
  end if;

  if not v_internal then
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
      case when p_category in ('visitor','new_visitor','regular_visitor','new_convert') and coalesce(p_wants_contact,false)
        then 'to_contact' else 'not_applicable' end,
      now(), now()
    ) returning id into v_person_id;
    v_is_new := true;
  else
    update public.general_census
    set category = case when v_internal then p_category else category end,
        department = coalesce(v_department, department),
        departments = case when cardinality(v_departments)>0 then v_departments else departments end,
        residence = coalesce(nullif(trim(coalesce(p_residence,'')), ''), residence),
        phone = coalesce(nullif(trim(coalesce(p_phone,'')), ''), phone),
        birth_date = coalesce(p_birth_date, birth_date),
        email = coalesce(v_email, email),
        wants_contact = wants_contact or coalesce(p_wants_contact,false),
        follow_up_status = case
          when v_internal then 'became_member'
          when category in ('visitor','new_visitor','regular_visitor','new_convert') and follow_up_status in ('not_applicable','to_contact') and p_wants_contact then 'to_contact'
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
