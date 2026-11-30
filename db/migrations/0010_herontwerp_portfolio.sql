-- 0010 – Herontwerp: strategische doelstellingen, centraal portfolio (Now/Next/Later),
-- projectgezondheid (RAG), mijlpalen, Run/Improve/Transform, bijdragende teams en capaciteitsraming.
-- Uitsluitend toevoegingen: er wordt niets verwijderd of overschreven.

-- ---------- Strategische doelstellingen (niveau 3) ----------
create table if not exists objectives (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{1,2}\.[A-Z]$'),
  pillar_id uuid not null references pillars(id),
  title text not null check (length(title) between 5 and 300),
  desired_result text,
  owner_name text check (owner_name is null or length(owner_name) <= 120),
  due text check (due is null or due in ('2027-Q1','2027-Q2','2027-Q3','2027-Q4','2027','2028','2029','Doorlopend')),
  health text not null default 'grijs' check (health in ('groen','oranje','rood','grijs')),
  health_note text,
  health_updated_at timestamptz,
  sort_order int not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists objectives_pillar_idx on objectives(pillar_id);

alter table topics add column if not exists objective_id uuid references objectives(id) on delete set null;
alter table goals  add column if not exists objective_id uuid references objectives(id) on delete set null;
create index if not exists topics_objective_idx on topics(objective_id);

alter table pillars add column if not exists owner_name text check (owner_name is null or length(owner_name) <= 120);
alter table teams add column if not exists expertise text;
alter table teams add column if not exists wip_limit int check (wip_limit is null or wip_limit between 1 and 50);

-- ---------- Centraal portfolio ----------
alter table projects add column if not exists objective_id uuid references objectives(id) on delete set null;
alter table projects add column if not exists expected_result text;
alter table projects add column if not exists priority text
  check (priority is null or priority in ('Now','Next','Later','Afgerond','On hold','Niet uitvoeren'));
alter table projects add column if not exists work_type text check (work_type is null or work_type in ('Run','Improve','Transform'));
alter table projects add column if not exists is_focus boolean not null default false;
alter table projects add column if not exists focus_order int;
alter table projects add column if not exists health text not null default 'grijs' check (health in ('groen','oranje','rood','grijs'));
alter table projects add column if not exists health_problem text;
alter table projects add column if not exists health_impact text;
alter table projects add column if not exists health_action text;
alter table projects add column if not exists health_owner text check (health_owner is null or length(health_owner) <= 120);
alter table projects add column if not exists health_due date;
alter table projects add column if not exists health_updated_at timestamptz;
create index if not exists projects_priority_idx on projects(priority);
create index if not exists projects_objective_idx on projects(objective_id);

-- Bijdragende teams naast het verantwoordelijke team (projects.team_id)
create table if not exists project_teams (
  project_id uuid not null references projects(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  primary key (project_id, team_id)
);

-- Mijlpalen: datum waarop behaald (voor ‘Recente resultaten’)
alter table milestones add column if not exists achieved_on date;
alter table milestones add column if not exists description text;

-- ---------- Capaciteitsraming per team, kwartaal en soort werk ----------
create table if not exists capacity_estimates (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams(id) on delete cascade,
  year int not null check (year between 2025 and 2035),
  quarter smallint not null check (quarter between 1 and 4),
  work_type text not null check (work_type in ('Run','Improve','Transform')),
  available_fte numeric(5,2) check (available_fte >= 0),   -- beschikbaar; null = onbekend
  required_fte numeric(5,2) check (required_fte >= 0),     -- benodigd; null = onbekend
  source_note text,
  updated_at timestamptz not null default now(),
  unique (team_id, year, quarter, work_type)
);

-- ---------- Rechten, RLS en audit ----------
do $$
declare t text; r text;
begin
  foreach t in array array['objectives','project_teams','capacity_estimates'] loop
    execute format('grant select, insert, update, delete on %I to app_user', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_read', t);
    execute format('drop policy if exists %I on %I', t || '_write', t);
    execute format('create policy %I on %I for select using (app.authenticated())', t || '_read', t);
    execute format($p$create policy %I on %I for all using (app.has_any_role(array['admin','teamleider','medewerker'])) with check (app.has_any_role(array['admin','teamleider','medewerker']))$p$, t || '_write', t);
    if t in ('objectives','capacity_estimates') then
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
