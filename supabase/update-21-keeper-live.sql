-- Update 21: keeper-redding als live gebeurtenis (Heren 1: "Keeper pakt", met de keeper die in doel staat).
-- Opnieuw uitvoeren kan geen kwaad.
alter table public.match_events drop constraint if exists match_events_soort_check;
alter table public.match_events add constraint match_events_soort_check
  check (soort in ('schot', 'tegengoal', 'twee_min', 'twee_min_tegen', 'balverlies', 'redding_keeper'));
notify pgrst, 'reload schema';
