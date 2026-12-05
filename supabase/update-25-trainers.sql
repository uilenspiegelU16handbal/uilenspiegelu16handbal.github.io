-- Update 25: extra trainers (bv. Wouter Van Put bij Heren 1) en de "maker" (Liam) die alles mag.
-- Voer uit in het Supabase-project van Heren 1 (en in U16 als je daar ook trainers wilt toevoegen). Opnieuw uitvoeren kan geen kwaad.

-- Naam bij een account (voor trainers, die geen speler zijn)
alter table public.profiles add column if not exists naam text;

-- De maker: herkend aan de SHA-256 van het e-mailadres (geen adres in de code)
create or replace function public.is_maker()
returns boolean language sql stable security definer set search_path = public, auth, extensions as $$
  select coalesce((
    select encode(extensions.digest(lower(trim(u.email)), 'sha256'), 'hex')
      = '185b3fd4c6a34b6dd92bb522afe3720e9fffbe2bd198fe48266ef29a6d823a83'
    from auth.users u where u.id = auth.uid()
  ), false);
$$;
revoke all on function public.is_maker() from public, anon;
grant execute on function public.is_maker() to authenticated;

-- Enkel de maker maakt iemand trainer (met naam) of neemt de trainer-rol weer af
create or replace function public.zet_trainer(gebruiker uuid, aan boolean, naam text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  schoon text := nullif(regexp_replace(trim(coalesce(naam, '')), '\s+', ' ', 'g'), '');
begin
  if not public.is_maker() then raise exception 'Enkel de maker kan trainers toevoegen of verwijderen.'; end if;
  if gebruiker = auth.uid() then raise exception 'Je kunt je eigen rol niet wijzigen.'; end if;
  if aan and schoon is null then raise exception 'Vul de naam van de trainer in.'; end if;
  if schoon is not null and length(schoon) > 60 then raise exception 'Die naam is te lang.'; end if;
  update public.profiles
     set role = case when aan then 'trainer' else 'speler' end,
         naam = coalesce(schoon, profiles.naam)
   where id = gebruiker;
  if not found then raise exception 'Account niet gevonden.'; end if;
end;
$$;
revoke all on function public.zet_trainer(uuid, boolean, text) from public, anon;
grant execute on function public.zet_trainer(uuid, boolean, text) to authenticated;
notify pgrst, 'reload schema';
