-- MC2G : autorisations granulaires par rubrique
create table if not exists public.mc2g_module_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module_key text not null check (module_key in (
    'members','youth_census','baptisms','departments','donations','prayers',
    'testimonials','events','news','visuals','seminars','mc2g_tv','replays','live'
  )),
  can_view boolean not null default false,
  can_manage boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id),
  unique(user_id,module_key),
  constraint manage_requires_view check (not can_manage or can_view)
);
create index if not exists mc2g_module_permissions_user_idx on public.mc2g_module_permissions(user_id);
alter table public.mc2g_module_permissions enable row level security;
revoke all on public.mc2g_module_permissions from anon, authenticated;
grant select on public.mc2g_module_permissions to authenticated;

create or replace function public.mc2g_has_module_permission(p_module text, p_action text default 'view')
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ) or exists (
    select 1 from public.mc2g_module_permissions mp
    where mp.user_id = auth.uid()
      and mp.module_key = p_module
      and case when p_action = 'manage' then mp.can_manage else mp.can_view end
  );
$$;
revoke all on function public.mc2g_has_module_permission(text,text) from public;
grant execute on function public.mc2g_has_module_permission(text,text) to authenticated;

drop policy if exists "Members can view own module permissions" on public.mc2g_module_permissions;
create policy "Members can view own module permissions"
on public.mc2g_module_permissions for select to authenticated
using (user_id = auth.uid() or exists (
  select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
));

create or replace function public.mc2g_set_module_permissions(target_user_id uuid, permissions jsonb)
returns void
language plpgsql security definer
set search_path = public
as $$
declare item jsonb; module_name text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise exception 'Accès réservé à l’administrateur général';
  end if;
  if target_user_id = auth.uid() then
    raise exception 'Vous ne pouvez pas modifier vos propres autorisations';
  end if;
  if jsonb_typeof(permissions) <> 'array' then
    raise exception 'Format des autorisations invalide';
  end if;
  delete from public.mc2g_module_permissions where user_id = target_user_id;
  for item in select * from jsonb_array_elements(permissions) loop
    module_name := item->>'module_key';
    if module_name not in ('members','youth_census','baptisms','departments','donations','prayers','testimonials','events','news','visuals','seminars','mc2g_tv','replays','live') then
      raise exception 'Rubrique non autorisée: %', module_name;
    end if;
    if coalesce((item->>'can_manage')::boolean,false) then
      insert into public.mc2g_module_permissions(user_id,module_key,can_view,can_manage,updated_by)
      values(target_user_id,module_name,true,true,auth.uid());
    elsif coalesce((item->>'can_view')::boolean,false) then
      insert into public.mc2g_module_permissions(user_id,module_key,can_view,can_manage,updated_by)
      values(target_user_id,module_name,true,false,auth.uid());
    end if;
  end loop;
end;
$$;
revoke all on function public.mc2g_set_module_permissions(uuid,jsonb) from public;
grant execute on function public.mc2g_set_module_permissions(uuid,jsonb) to authenticated;


-- RPC de compatibilité : permet aussi d'enregistrer le rôle général depuis l'interface.
create or replace function public.mc2g_assign_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_admin_id uuid := auth.uid();
  admin_count integer;
begin
  if current_admin_id is null or not exists (
    select 1 from public.profiles where id = current_admin_id and role = 'admin'
  ) then
    raise exception 'Accès refusé : administrateur général requis.';
  end if;
  if new_role not in ('member','prayer_team','content_manager','admin') then
    raise exception 'Rôle invalide.';
  end if;
  if target_user_id is null then
    raise exception 'Membre introuvable.';
  end if;
  if target_user_id = current_admin_id then
    raise exception 'Vous ne pouvez pas modifier votre propre rôle.';
  end if;
  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise exception 'Ce compte ne possède pas encore de profil MC2G.';
  end if;
  if new_role <> 'admin' then
    select count(*) into admin_count from public.profiles where role = 'admin';
    if admin_count <= 1 and exists (
      select 1 from public.profiles where id = target_user_id and role = 'admin'
    ) then
      raise exception 'Impossible de retirer le dernier administrateur général.';
    end if;
  end if;
  update public.profiles set role = new_role, updated_at = now() where id = target_user_id;
end;
$$;
revoke all on function public.mc2g_assign_role(uuid,text) from public, anon;
grant execute on function public.mc2g_assign_role(uuid,text) to authenticated;
