-- =========================================================
-- Heren 1: testmatch van 60 minuten tegen "Test", met live-acties (ENKEL in het Heren 1-project uitvoeren).
-- Eindstand 31 – 27. Schoten (goal / redding / mis, met positie en doelzone), keeper-reddingen,
-- tegengoals, 2 minuten, balverlies en time-outs, verspreid over twee helften van 30 minuten.
-- De uitslag wordt NIET in score_voor/score_tegen gezet, zodat de ploegstats (uitslagen, gewonnen/verloren) niet veranderen.
-- Weg ermee: onderaan staat de regel om de testmatch weer te verwijderen.
-- =========================================================
do $$
declare
  m uuid;
  veld uuid[];
  keepers uuid[];
  pos text[] := array['LH', 'LO', 'MO', 'RO', 'RH', 'CIR', '7M', 'TA'];
  n int;
  h int;
begin
  perform setseed(0.42);

  select array_agg(id order by rugnummer) into veld from public.players where coalesce(positie, '') not ilike '%doelman%';
  select array_agg(id order by rugnummer) into keepers from public.players where positie ilike '%doelman%';
  if veld is null then select array_agg(id order by rugnummer) into veld from public.players; end if;
  if veld is null then raise exception 'Er staan nog geen spelers in de app.'; end if;

  insert into public.matches (datum, tegenstander, thuis, helft_minuten)
  values (current_date, 'Test', true, 30)
  on conflict (datum, tegenstander) do update set helft_minuten = 30
  returning id into m;
  delete from public.match_events where match_id = m;   -- opnieuw uitvoeren = opnieuw opbouwen

  -- Tijdelijke lijst met acties, daarna in volgorde van de klok wegschrijven
  create temporary table if not exists tm (helft int, seconde int, soort text, player_id uuid, positie text, resultaat text, doelzone int) on commit drop;
  delete from tm;

  -- Onze schoten: 31 goals, 9 gestopt door hun keeper, 6 naast
  for n in 1..46 loop
    insert into tm values (
      1 + (n % 2), floor(random() * 1800)::int, 'schot',
      veld[1 + floor(random() * array_length(veld, 1))::int],
      pos[1 + floor(random() * 8)::int],
      case when n <= 31 then 'goal' when n <= 40 then 'redding' else 'mis' end,
      case when n <= 40 then 1 + floor(random() * 9)::int end);
  end loop;

  -- Tegenstander: 27 goals en 12 reddingen van onze keeper (1e helft keeper 1, 2e helft keeper 2 als die er is)
  for n in 1..39 loop
    h := 1 + (n % 2);
    insert into tm values (h, floor(random() * 1800)::int,
      case when n <= 27 then 'tegengoal' else 'redding_keeper' end,
      case when keepers is null then null else keepers[least(h, array_length(keepers, 1))] end,
      null, null, null);
  end loop;

  -- 2 minuten: 3 voor ons, 2 voor de tegenstander
  for n in 1..3 loop insert into tm values (1 + (n % 2), floor(random() * 1800)::int, 'twee_min', veld[1 + floor(random() * array_length(veld, 1))::int], null, null, null); end loop;
  for n in 1..2 loop insert into tm values (n, floor(random() * 1800)::int, 'twee_min_tegen', null, null, null, null); end loop;

  -- Balverlies: 11, waarvan 3 zonder speler (zoals in de simpele versie)
  for n in 1..11 loop
    insert into tm values (1 + (n % 2), floor(random() * 1800)::int, 'balverlies',
      case when n <= 8 then veld[1 + floor(random() * array_length(veld, 1))::int] end, null, null, null);
  end loop;

  -- Time-outs: 2 voor ons, 1 voor de tegenstander
  insert into tm values (1, 1260, 'time_out', null, null, null, null), (2, 1500, 'time_out', null, null, null, null),
                        (2, 900, 'time_out_tegen', null, null, null, null);

  insert into public.match_events (id, match_id, player_id, soort, positie, resultaat, doelzone, helft, seconde, created_at)
  select gen_random_uuid(), m, player_id, soort, positie, resultaat, doelzone, helft, seconde,
         now() - interval '1 day' + make_interval(secs => (helft - 1) * 1800 + seconde)
    from tm;

  raise notice 'Testmatch aangemaakt: % (31 – 27)', m;
end $$;

-- Testmatch weer verwijderen (de acties gaan mee weg):
-- delete from public.matches where tegenstander = 'Test';
