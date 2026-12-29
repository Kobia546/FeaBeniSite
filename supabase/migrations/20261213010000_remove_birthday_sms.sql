-- Suppression définitive de la fonctionnalité SMS d'anniversaire MC2G.
-- Les dates de naissance des fiches sont conservées.
drop function if exists public.mc2g_register_general_census(
  text,text,text,text,text,text,text,text[],date,text,boolean,boolean
);
drop table if exists public.general_census_birthday_sms_log;
alter table public.general_census
  drop column if exists birthday_sms_opt_in_at,
  drop column if exists birthday_sms_opt_out_at,
  drop column if exists birthday_sms_opt_in;
