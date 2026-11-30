-- 0009 – Teams, ambitieniveau (nu → gewenst), meetbare doelstellingen met bronnen
-- (A3-jaarplan, M&I-rapport, medewerkersinput), bijdragen per medewerker (kan/wil)
-- en planning van onderwerpen per kwartaal.
-- Inhoud uit interne documenten wordt NIET via migratie of seed geladen, maar via een
-- SQL-script in Supabase (de repository is openbaar).

-- ---------- Teams binnen Digitale Informatie ----------
create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9-]{2,40}$'),
  name text not null unique check (length(name) between 2 and 80),
  icon text not null default 'Users',
  description text,
  pillar_numbers int[] not null default '{}',   -- pijlers waar het team vooral aan werkt
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table team_members add column if not exists team_id uuid references teams(id) on delete set null;
alter table topics       add column if not exists team_id uuid references teams(id) on delete set null;
alter table projects     add column if not exists team_id uuid references teams(id) on delete set null;
create index if not exists topics_team_idx on topics(team_id);
create index if not exists projects_team_idx on projects(team_id);

-- ---------- Ambitieniveau 1–5: waar staan we nu, waar willen we naartoe ----------
alter table pillars add column if not exists level_now smallint check (level_now between 1 and 5);
alter table pillars add column if not exists level_target smallint check (level_target between 1 and 5);
alter table pillars add column if not exists level_now_text text;
alter table pillars add column if not exists level_target_text text;
alter table topics  add column if not exists level_now smallint check (level_now between 1 and 5);
alter table topics  add column if not exists level_target smallint check (level_target between 1 and 5);
alter table topics  add column if not exists level_note text;

-- ---------- Planning: onderwerpen schuiven tussen kwartalen ----------
alter table topics add column if not exists planned_quarter text
  check (planned_quarter is null or planned_quarter in ('2027-Q1','2027-Q2','2027-Q3','2027-Q4','2028 of later'));
alter table topics add column if not exists sort_order int not null default 0;

-- ---------- KPI's: status van afstemming ----------
alter table kpis add column if not exists agreement_status text not null default 'Concept'
  check (agreement_status in ('Concept','In overleg','Vastgesteld'));

-- ---------- Bronnen: A3-jaarplan, M&I-rapport, medewerkersinput ----------
create table if not exists strategy_refs (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('A3-jaarplan','M&I-rapport','Medewerkersinput')),
  kind text not null check (kind in ('A3-doel','Speerpunt','Van-naar','Werkpakket','Bevinding','Thema')),
  code text not null unique check (length(code) between 1 and 40),
  title text not null check (length(title) between 2 and 300),
  description text,
  from_text text,                                  -- bij Van-naar: huidige situatie
  to_text text,                                    -- bij Van-naar: gewenste situatie
  pillar_numbers int[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Doelstellingen (meetbaar) ----------
create sequence if not exists goal_number_seq;
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default ('D-' || lpad(nextval('goal_number_seq')::text, 3, '0')),
  title text not null check (length(title) between 2 and 300),
  description text,
  kind text not null default 'Strategisch' check (kind in ('Strategisch','Team & ontwikkeling')),
  pillar_id uuid references pillars(id) on delete set null,
  topic_id uuid references topics(id) on delete set null,
  team_id uuid references teams(id) on delete set null,
  measure text,          -- hoe meten we het (indicator)
  baseline text,         -- waar staan we nu (nulmeting)
  target text,           -- streefwaarde / wanneer is het behaald
  due text check (due is null or due in ('2027-Q1','2027-Q2','2027-Q3','2027-Q4','2027','2028','Doorlopend')),
  status text not null default 'Concept' check (status in ('Concept','Vastgesteld','Op koers','Aandacht nodig','Behaald','Niet behaald')),
  owner_name text check (owner_name is null or length(owner_name) <= 120),
  kpi_id uuid references kpis(id) on delete set null,
  source_note text,
  sort_order int not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists goals_pillar_idx on goals(pillar_id);
create index if not exists goals_team_idx on goals(team_id);

create table if not exists goal_refs (
  goal_id uuid not null references goals(id) on delete cascade,
  ref_id uuid not null references strategy_refs(id) on delete cascade,
  primary key (goal_id, ref_id)
);

-- Extra onderwerpen bij een doelstelling (naast het hoofdonderwerp)
create table if not exists goal_topics (
  goal_id uuid not null references goals(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  primary key (goal_id, topic_id)
);

-- ---------- Bijdragen: wat kan en wil een medewerker bijdragen ----------
create table if not exists member_goals (
  member_id uuid not null references team_members(id) on delete cascade,
  goal_id uuid not null references goals(id) on delete cascade,
  can boolean not null default false,
  wants boolean not null default false,
  note text check (note is null or length(note) <= 500),
  updated_at timestamptz not null default now(),
  primary key (member_id, goal_id),
  check (can or wants)
);

-- ---------- Rechten, RLS en audit ----------
do $$
declare t text; r text;
begin
  foreach t in array array['teams','strategy_refs','goals','goal_refs','goal_topics','member_goals'] loop
    execute format('grant select, insert, update, delete on %I to app_user', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_read', t);
    execute format('drop policy if exists %I on %I', t || '_write', t);
    execute format('create policy %I on %I for select using (app.authenticated())', t || '_read', t);
    execute format($p$create policy %I on %I for all using (app.has_any_role(array['admin','teamleider','medewerker'])) with check (app.has_any_role(array['admin','teamleider','medewerker']))$p$, t || '_write', t);
    execute format('drop trigger if exists %I on %I', t || '_audit', t);
    if t in ('teams','strategy_refs','goals') then
      execute format('create trigger %I after insert or update or delete on %I for each row execute function app.audit()', t || '_audit', t);
    end if;
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute format('revoke all on %I from %I', t, r);
      end if;
    end loop;
  end loop;
end $$;
grant usage, select on sequence goal_number_seq to app_user;
