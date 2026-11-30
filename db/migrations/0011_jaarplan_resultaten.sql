-- 0011 – Interactief jaarplan: kwartaalresultaten als centraal sturingsobject,
-- met twee ontwikkelrichtingen: strategische ontwikkeling (7 pijlers) en
-- team- en afdelingsontwikkeling (ontwikkelthema's).
-- Alleen toevoegingen en het verruimen van twee controles; er wordt niets verwijderd.
-- Projecten blijven in de database maar zijn geen onderdeel meer van de gebruikersschermen.

-- ---------- Ontwikkelthema's voor team- en afdelingsontwikkeling ----------
create table if not exists dev_themes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^T[0-9]{1,2}$'),
  name text not null check (length(name) between 2 and 120),
  ambition text,
  description text,
  sort_order int not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Doelstellingen horen bij een pijler óf bij een ontwikkelthema (één administratie)
alter table objectives add column if not exists theme_id uuid references dev_themes(id);
alter table objectives alter column pillar_id drop not null;
alter table objectives drop constraint if exists objectives_code_check;
alter table objectives add constraint objectives_code_check check (code ~ '^T?[0-9]{1,2}\.[A-Z]$');
alter table objectives drop constraint if exists objectives_direction_check;
alter table objectives add constraint objectives_direction_check check ((pillar_id is null) <> (theme_id is null));

-- ---------- Kwartaalresultaten ----------
create table if not exists quarter_results (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 3 and 200),
  description text,                                     -- korte omschrijving gewenst resultaat
  year int not null check (year between 2024 and 2040),
  quarter smallint not null check (quarter between 1 and 4),
  original_year int not null,                           -- oorspronkelijke planning blijft bewaard
  original_quarter smallint not null check (original_quarter between 1 and 4),
  pillar_id uuid references pillars(id),
  theme_id uuid references dev_themes(id),
  objective_id uuid references objectives(id) on delete set null,
  scope_team_id uuid references teams(id) on delete set null,   -- null = hele afdeling
  owner_name text check (owner_name is null or length(owner_name) <= 120),
  priority text not null default 'Normaal' check (priority in ('Hoog','Normaal')),
  status text not null default 'Niet gestart' check (status in
    ('Niet gestart','Op koers','Aandacht vereist','Niet op koers','Behaald','Doorgeschoven','Vervallen')),
  success_criteria text,
  progress_note text,
  dependencies text,
  achieved_on date,
  is_focus boolean not null default false,
  sort_order int not null default 0,
  status_updated_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((pillar_id is null) <> (theme_id is null)),
  check (status <> 'Behaald' or achieved_on is not null)
);
create index if not exists quarter_results_period_idx on quarter_results(year, quarter);
create index if not exists quarter_results_pillar_idx on quarter_results(pillar_id);
create index if not exists quarter_results_theme_idx on quarter_results(theme_id);

create table if not exists quarter_result_teams (
  result_id uuid not null references quarter_results(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  primary key (result_id, team_id)
);

-- Verplaatsingen naar een ander kwartaal (historie; de oorspronkelijke planning blijft zichtbaar)
create table if not exists quarter_result_moves (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null references quarter_results(id) on delete cascade,
  from_year int not null, from_quarter smallint not null,
  to_year int not null, to_quarter smallint not null,
  note text,
  moved_at timestamptz not null default now()
);

-- ---------- Rechten, RLS en audit ----------
do $$
declare t text; r text;
begin
  foreach t in array array['dev_themes','quarter_results','quarter_result_teams','quarter_result_moves'] loop
    execute format('grant select, insert, update, delete on %I to app_user', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_read', t);
    execute format('drop policy if exists %I on %I', t || '_write', t);
    execute format('create policy %I on %I for select using (app.authenticated())', t || '_read', t);
    execute format($p$create policy %I on %I for all using (app.has_any_role(array['admin','teamleider','medewerker'])) with check (app.has_any_role(array['admin','teamleider','medewerker']))$p$, t || '_write', t);
    if t in ('dev_themes','quarter_results','quarter_result_moves') then
      execute format('drop trigger if exists %I on %I', t || '_audit', t);
      execute format('create trigger %I after insert or update or delete on %I for each row execute function app.audit()', t || '_audit', t);
    end if;
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute format('revoke all on %I from %I', t, r);
      end if;
    end loop;
  end loop;
end $$;
