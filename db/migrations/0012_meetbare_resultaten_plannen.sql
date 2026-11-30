-- 0012 – Meetbare resultaten inplannen per kwartaal en meerdere eigenaren per meetbaar resultaat.
-- Alleen toevoegingen; bestaande eigenaren worden overgenomen in de nieuwe lijst.

alter table quarter_results add column if not exists goal_id uuid references goals(id) on delete set null;
create index if not exists quarter_results_goal_idx on quarter_results(goal_id);

alter table goals add column if not exists owner_names text[] not null default '{}';
update goals set owner_names = array[owner_name] where owner_name is not null and owner_names = '{}';
