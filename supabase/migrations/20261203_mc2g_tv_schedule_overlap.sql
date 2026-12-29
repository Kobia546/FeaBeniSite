-- MC2G TV: protection en base contre les chevauchements de créneaux actifs.
-- La migration church_tv_schedule doit déjà avoir été exécutée.
create or replace function public.mc2g_tv_prevent_schedule_overlap()
returns trigger
language plpgsql
as $$
begin
  if new.is_active then
    -- Sérialise les écritures pour un même jour, y compris les insertions simultanées.
    perform pg_advisory_xact_lock(20261203, new.day_of_week);

    if exists (
      select 1
      from public.church_tv_schedule s
      where s.day_of_week = new.day_of_week
        and s.is_active = true
        and s.id is distinct from new.id
        and new.start_time < s.end_time
        and new.end_time > s.start_time
    ) then
      raise exception 'Ce créneau chevauche déjà une autre émission active de ce jour.'
        using errcode = '23P01';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists church_tv_schedule_no_overlap on public.church_tv_schedule;
create trigger church_tv_schedule_no_overlap
before insert or update of day_of_week, start_time, end_time, is_active
on public.church_tv_schedule
for each row
execute function public.mc2g_tv_prevent_schedule_overlap();

notify pgrst, 'reload schema';
