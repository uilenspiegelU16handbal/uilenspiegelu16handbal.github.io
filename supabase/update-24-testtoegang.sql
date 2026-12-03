-- Update 24: een speler-account mag de testversie (/test/) bekijken, als speler.
-- Voer uit in ELK Supabase-project waar je dit wilt (U16 en/of Heren 1). Opnieuw uitvoeren kan geen kwaad.
alter table public.profiles add column if not exists mag_testen boolean not null default false;

-- Trainer zet het vinkje "Testversie" aan of uit
create or replace function public.zet_testtoegang(gebruiker uuid, aan boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'Enkel de trainer kan dit wijzigen.'; end if;
  update public.profiles set mag_testen = coalesce(aan, false) where id = gebruiker;
  if not found then raise exception 'Account niet gevonden.'; end if;
end;
$$;
revoke all on function public.zet_testtoegang(uuid, boolean) from public, anon;
grant execute on function public.zet_testtoegang(uuid, boolean) to authenticated;
notify pgrst, 'reload schema';
