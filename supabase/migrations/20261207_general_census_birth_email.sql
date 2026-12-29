-- Ajout de la date de naissance et de l'adresse e-mail aux fiches personnelles MC2G
alter table public.general_census
  add column if not exists birth_date date,
  add column if not exists email text;

-- Remplace la fonction de recensement par sa version enrichie.
drop function if exists public.mc2g_register_general_census(text,text,text,text,text,text,text);

create function public.mc2g_register_general_census(
  p_full_name text,
  p_category text,
  p_department text,
  p_residence text,
  p_phone text,
  p_attendance_reason text,
  p_detail text default null,
  p_birth_date date default null,
  p_email text default null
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
  v_identity_key text;
begin
  if char_length(trim(coalesce(p_full_name,''))) not between 2 and 160 then
    raise exception 'Nom complet invalide';
  end if;
  if p_category is null or p_category not in ('member','visitor','passing') then
    raise exception 'Catégorie invalide';
  end if;
  if p_attendance_reason is null or p_attendance_reason not in ('culte','programme','formation','seminaire','rendez_vous_prophete') then
    raise exception 'Motif invalide';
  end if;
  if p_attendance_reason in ('programme','formation','seminaire') and v_detail is null then
    raise exception 'Une précision est obligatoire pour ce motif';
  end if;
  if p_attendance_reason in ('culte','rendez_vous_prophete') then v_detail := null; end if;
  if p_email is not null and length(trim(p_email)) > 254 then raise exception 'Adresse e-mail invalide'; end if;
  if p_category <> 'member' and (nullif(trim(coalesce(p_residence,'')),'') is null or v_phone is null) then
    raise exception 'Téléphone et résidence obligatoires pour les non-membres';
  end if;

  if v_phone is not null then
    v_identity_key := 'phone:' || v_phone;
  elsif v_residence <> '' then
    v_identity_key := 'name-residence:' || v_name || ':' || v_residence;
  else
    v_identity_key := null;
  end if;

  if v_identity_key is not null then
    perform pg_advisory_xact_lock(hashtextextended(v_identity_key, 0));
    if v_phone is not null then
      select id into v_person_id from public.general_census
      where regexp_replace(coalesce(phone,''), '[^0-9]', '', 'g') = v_phone
      order by created_at asc limit 1;
    else
      select id into v_person_id from public.general_census
      where lower(regexp_replace(trim(full_name), '\\s+', ' ', 'g')) = v_name
        and lower(regexp_replace(trim(coalesce(residence,'')), '\\s+', ' ', 'g')) = v_residence
      order by created_at asc limit 1;
    end if;
  end if;

  if v_person_id is null then
    insert into public.general_census (
      full_name, category, department, residence, phone, attendance_reason, detail, birth_date, email
    ) values (
      trim(p_full_name), p_category,
      case when p_category = 'member' then nullif(trim(coalesce(p_department,'')),'') else null end,
      nullif(trim(coalesce(p_residence,'')),''), nullif(trim(coalesce(p_phone,'')),''),
      p_attendance_reason, v_detail, p_birth_date, nullif(lower(trim(coalesce(p_email,''))),'')
    ) returning id into v_person_id;
  else
    update public.general_census
    set birth_date = coalesce(birth_date, p_birth_date),
        email = coalesce(email, nullif(lower(trim(coalesce(p_email,''))),''))
    where id = v_person_id;
  end if;

  insert into public.general_census_attendance(person_id, attendance_reason, detail)
  values (v_person_id, p_attendance_reason, v_detail)
  returning id into v_attendance_id;

  return jsonb_build_object('person_id',v_person_id,'attendance_id',v_attendance_id);
end;
$$;

revoke all on function public.mc2g_register_general_census(text,text,text,text,text,text,text,date,text) from public;
grant execute on function public.mc2g_register_general_census(text,text,text,text,text,text,text,date,text) to anon, authenticated;
