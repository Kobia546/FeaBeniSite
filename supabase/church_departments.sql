-- MC2G — catalogue des départements
-- À exécuter dans Supabase SQL Editor avant d'utiliser /administration/departements.

create table if not exists public.church_departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  mission text not null default '',
  icon text not null default '✦',
  color text not null default '#2459b5',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint church_departments_name_unique unique (name),
  constraint church_departments_name_length check (char_length(trim(name)) between 2 and 100),
  constraint church_departments_description_length check (char_length(description) <= 700),
  constraint church_departments_mission_length check (char_length(mission) <= 1000)
);

alter table public.church_departments enable row level security;

drop policy if exists "Départements actifs visibles publiquement" on public.church_departments;
create policy "Départements actifs visibles publiquement"
on public.church_departments for select to anon, authenticated
using (is_active = true or public.mc2g_has_role(array['admin']));

drop policy if exists "Administrateurs gérer départements" on public.church_departments;
create policy "Administrateurs gérer départements"
on public.church_departments for all to authenticated
using (public.mc2g_has_role(array['admin']))
with check (public.mc2g_has_role(array['admin']));

grant select on public.church_departments to anon, authenticated;
grant insert, update, delete on public.church_departments to authenticated;

insert into public.church_departments (name, description, mission, icon, color, sort_order)
values
('Pastorale','Accompagnement spirituel, enseignement biblique et conduite de la communauté.','Veiller à la vie spirituelle de l’église, accompagner les fidèles et soutenir la vision pastorale.','✝','#2459b5',1),
('Diaconat','Service, accueil, assistance et organisation pratique de la vie de l’église.','Servir l’assemblée avec disponibilité, ordre, bienveillance et esprit d’équipe.','🤲','#259e67',2),
('Intercession','Prière, consécration et soutien spirituel des membres et des activités.','Porter les sujets de prière de l’église et soutenir les programmes dans la prière.','🙏','#8651c6',3),
('Évangélisation','Annonce de l’Évangile, témoignage et actions missionnaires.','Partager le message de Jésus-Christ et contribuer à faire connaître la foi autour de nous.','📣','#e99b26',4),
('Formation','Enseignement, apprentissage biblique et croissance dans la foi.','Aider chaque fidèle à approfondir la Parole et à développer ses dons et ses capacités.','📖','#168d9a',5),
('Louange','Louange, adoration et préparation des temps de célébration.','Conduire l’assemblée dans la louange avec préparation, unité et excellence.','♫','#c64c9d',6),
('Jeunesse','Encadrement, édification et activités dédiées à la jeunesse.','Accompagner les jeunes dans leur foi, leur engagement et leur épanouissement.','♟','#7dbd35',7),
('Couples & Familles','Accompagnement des couples, des familles et promotion de la vie familiale.','Fortifier les foyers et encourager des relations familiales fondées sur l’amour et la foi.','♡','#8351d5',8)
on conflict (name) do nothing;
