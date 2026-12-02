-- Update 22: time-outs als live gebeurtenis (Heren 1: time-out voor ons of voor de tegenstander).
-- Opnieuw uitvoeren kan geen kwaad.
alter table public.match_events drop constraint if exists match_events_soort_check;
alter table public.match_events add constraint match_events_soort_check
  check (soort in ('schot', 'tegengoal', 'twee_min', 'twee_min_tegen', 'balverlies', 'redding_keeper', 'time_out', 'time_out_tegen'));
notify pgrst, 'reload schema';
