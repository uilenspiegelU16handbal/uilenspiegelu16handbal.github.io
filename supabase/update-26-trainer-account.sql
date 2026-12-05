-- Update 26: de maker maakt zelf een trainer-account aan (naam, gebruikersnaam of e-mail, tijdelijk wachtwoord).
-- De trainer logt in en moet bij de eerste keer zelf een nieuw wachtwoord kiezen.
-- Zonder e-mail: de app maakt er "<gebruikersnaam>@login.uilenspiegel.invalid" van (er wordt nooit naar gemaild).
-- Vereist update-25-trainers.sql. Voer uit in het Supabase-project van Heren 1 (en U16 als je wilt). Opnieuw uitvoeren kan geen kwaad.

-- Moet bij de volgende keer inloggen een eigen wachtwoord kiezen?
alter table public.profiles add column if not exists moet_ww_wijzigen boolean not null default false;

-- Na het kiezen van een eigen wachtwoord: vlag uit (enkel voor jezelf)
create or replace function public.ww_gewijzigd()
returns void language sql security definer set search_path = public as $$
  update public.profiles set moet_ww_wijzigen = false where id = auth.uid();
$$;
revoke all on function public.ww_gewijzigd() from public, anon;
grant execute on function public.ww_gewijzigd() to authenticated;

create or replace function public.maak_trainer_account(email text, naam text, wachtwoord text)
returns uuid language plpgsql security definer set search_path = public, auth, extensions as $$
declare
  adres  text := lower(trim(coalesce(email, '')));
  schoon text := nullif(regexp_replace(trim(coalesce(naam, '')), '\s+', ' ', 'g'), '');
  nieuw  uuid;
begin
  if not public.is_maker() then raise exception 'Enkel de maker kan trainer-accounts aanmaken.'; end if;
  if adres !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Vul een geldig e-mailadres in.'; end if;
  if schoon is null or length(schoon) > 60 then raise exception 'Vul de naam van de trainer in.'; end if;
  if length(coalesce(wachtwoord, '')) < 6 then raise exception 'Het wachtwoord moet minstens 6 tekens lang zijn.'; end if;

  select u.id into nieuw from auth.users u where lower(u.email) = adres;
  if nieuw is null then
    nieuw := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', nieuw, 'authenticated', 'authenticated', adres,
            extensions.crypt(wachtwoord, extensions.gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), nieuw, nieuw::text,
            jsonb_build_object('sub', nieuw::text, 'email', adres, 'email_verified', true),
            'email', now(), now(), now());
  else
    -- Bestaat al (bv. zelf geregistreerd): wachtwoord instellen en bevestigen
    if nieuw = auth.uid() then raise exception 'Dat is je eigen account.'; end if;
    update auth.users set encrypted_password = extensions.crypt(wachtwoord, extensions.gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
     where id = nieuw;
  end if;

  insert into public.profiles (id, email, role, naam, moet_ww_wijzigen) values (nieuw, adres, 'trainer', schoon, true)
  on conflict (id) do update set role = 'trainer', naam = excluded.naam, moet_ww_wijzigen = true;
  return nieuw;
end;
$$;
revoke all on function public.maak_trainer_account(text, text, text) from public, anon;
grant execute on function public.maak_trainer_account(text, text, text) to authenticated;

-- De maker mag ook het wachtwoord van een trainer opnieuw instellen (bv. Wouter is het vergeten)
create or replace function public.zet_wachtwoord(gebruiker uuid, wachtwoord text)
returns void language plpgsql security definer set search_path = public, auth, extensions as $$
begin
  if not public.is_trainer() then raise exception 'Enkel de trainer kan dit.'; end if;
  if gebruiker = auth.uid() then raise exception 'Wijzig je eigen wachtwoord via "Wachtwoord vergeten".'; end if;
  if not public.is_maker() and exists (select 1 from public.profiles where id = gebruiker and role = 'trainer') then
    raise exception 'Het wachtwoord van een trainer kan hier niet gewijzigd worden.';
  end if;
  if length(coalesce(wachtwoord, '')) < 6 then raise exception 'Het wachtwoord moet minstens 6 tekens lang zijn.'; end if;
  update auth.users set encrypted_password = extensions.crypt(wachtwoord, extensions.gen_salt('bf')), updated_at = now()
   where id = gebruiker;
  if not found then raise exception 'Account niet gevonden.'; end if;
  -- Tijdelijk wachtwoord voor een trainer: bij de volgende keer inloggen zelf een nieuw kiezen
  update public.profiles set moet_ww_wijzigen = true where id = gebruiker and role = 'trainer';
end;
$$;
revoke all on function public.zet_wachtwoord(uuid, text) from public, anon;
grant execute on function public.zet_wachtwoord(uuid, text) to authenticated;
notify pgrst, 'reload schema';
