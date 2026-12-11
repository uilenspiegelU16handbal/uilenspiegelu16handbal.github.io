-- Update 28: U16 live zoals Heren 1 (keeper pakt, time-outs, selectie van max 16).
-- Bundelt update-21, update-22 en update-23. Voer uit in het Supabase-project van U16. Opnieuw uitvoeren kan geen kwaad.

-- Nieuwe soorten live-acties: redding van onze keeper en time-outs
alter table public.match_events drop constraint if exists match_events_soort_check;
alter table public.match_events add constraint match_events_soort_check
  check (soort in ('schot', 'tegengoal', 'twee_min', 'twee_min_tegen', 'balverlies', 'redding_keeper', 'time_out', 'time_out_tegen'));

-- Selectie per match (maximum 16 spelers op het wedstrijdblad)
alter table public.matches add column if not exists selectie uuid[];

create or replace function public.zet_selectie(wedstrijd uuid, spelers uuid[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_trainer() or public.is_watcher()) then raise exception 'Geen toegang.'; end if;
  if coalesce(array_length(spelers, 1), 0) > 16 then raise exception 'Maximum 16 spelers in de selectie.'; end if;
  update public.matches set selectie = spelers where id = wedstrijd;
end;
$$;
revoke all on function public.zet_selectie(uuid, uuid[]) from public, anon;
grant execute on function public.zet_selectie(uuid, uuid[]) to authenticated;
notify pgrst, 'reload schema';
