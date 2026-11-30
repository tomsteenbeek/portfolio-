-- 0014 – Operationele tussenresultaten onder een meetbaar resultaat (goals).
-- Optioneel, één niveau diep (geen verdere onderverdeling), eigen eigenaar, kwartaal en jaar.
-- Verwijderen in de interface = archiveren (archived_at); niets wordt definitief verwijderd. Alleen toevoegingen.

create table if not exists goal_steps (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  title text not null check (length(title) between 3 and 200),
  owner_name text check (owner_name is null or length(owner_name) <= 120),
  year int not null check (year between 2024 and 2040),
  quarter smallint check (quarter is null or quarter between 1 and 4),   -- null = nog niet gepland
  status text not null default 'Niet gestart' check (status in ('Niet gestart','In uitvoering','Afgerond')),
  note text check (note is null or length(note) <= 2000),
  sort_order int not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists goal_steps_goal_idx on goal_steps(goal_id);
create index if not exists goal_steps_period_idx on goal_steps(year, quarter);

do $$
declare r text;
begin
  grant select, insert, update, delete on goal_steps to app_user;
  alter table goal_steps enable row level security;
  drop policy if exists goal_steps_read on goal_steps;
  drop policy if exists goal_steps_write on goal_steps;
  create policy goal_steps_read on goal_steps for select using (app.authenticated());
  create policy goal_steps_write on goal_steps for all
    using (app.has_any_role(array['admin','teamleider','medewerker'])) with check (app.has_any_role(array['admin','teamleider','medewerker']));
  drop trigger if exists goal_steps_audit on goal_steps;
  create trigger goal_steps_audit after insert or update or delete on goal_steps for each row execute function app.audit();
  foreach r in array array['anon','authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on goal_steps from %I', r);
    end if;
  end loop;
end $$;
