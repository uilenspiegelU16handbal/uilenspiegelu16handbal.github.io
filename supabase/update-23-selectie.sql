-- Update 23: selectie per match (Heren 1: maximum 16 spelers op het wedstrijdblad).
-- Opnieuw uitvoeren kan geen kwaad.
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
