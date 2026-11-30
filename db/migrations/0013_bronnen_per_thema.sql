-- 0013 – Bronnen (A3-jaarplan, M&I-rapport, medewerkersinput) ook koppelbaar aan ontwikkelthema's.
alter table strategy_refs add column if not exists theme_codes text[] not null default '{}';
