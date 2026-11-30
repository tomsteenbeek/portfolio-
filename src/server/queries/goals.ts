import type { Db } from "@/lib/db";

export type TeamRow = { id: string; code: string; name: string; icon: string; description: string | null; pillar_numbers: number[]; sort_order: number };
export type RefRow = { id: string; source: string; kind: string; code: string; title: string; description: string | null; from_text: string | null; to_text: string | null; pillar_numbers: number[] };
export type GoalRow = {
  id: string; number: string; title: string; description: string | null; kind: string; status: string; due: string | null;
  measure: string | null; baseline: string | null; target: string | null; owner_name: string | null; source_note: string | null;
  pillar_id: string | null; pillar_number: number | null; pillar_title: string | null;
  topic_id: string | null; topic_code: string | null; topic_title: string | null;
  team_id: string | null; team_name: string | null; team_code: string | null; team_icon: string | null;
  kpi_id: string | null; kpi_name: string | null;
  refs: { id: string; code: string; source: string; kind: string; title: string }[];
  extra_topics: { id: string; code: string; title: string }[];
  can: number; wants: number;
};

export async function listTeams(db: Db) {
  return db.query<TeamRow>(`select id, code, name, icon, description, pillar_numbers, sort_order from teams order by sort_order, name`);
}

export async function listRefs(db: Db) {
  return db.query<RefRow & { goals: number }>(
    `select r.id, r.source, r.kind, r.code, r.title, r.description, r.from_text, r.to_text, r.pillar_numbers,
            (select count(*) from goal_refs gr join goals g on g.id = gr.goal_id where gr.ref_id = r.id and g.archived_at is null)::int as goals
       from strategy_refs r order by r.source, r.sort_order, r.code`);
}

const GOAL_SELECT = `
  select g.id, g.number, g.title, g.description, g.kind, g.status, g.due, g.measure, g.baseline, g.target, g.owner_name, g.source_note,
         g.pillar_id, p.number as pillar_number, p.title as pillar_title,
         g.topic_id, t.code as topic_code, t.title as topic_title,
         g.team_id, tm.name as team_name, tm.code as team_code, tm.icon as team_icon,
         g.kpi_id, k.name as kpi_name,
         coalesce((select json_agg(json_build_object('id', r.id, 'code', r.code, 'source', r.source, 'kind', r.kind, 'title', r.title) order by r.source, r.sort_order)
                     from goal_refs gr join strategy_refs r on r.id = gr.ref_id where gr.goal_id = g.id), '[]') as refs,
         coalesce((select json_agg(json_build_object('id', x.id, 'code', x.code, 'title', x.title) order by x.code)
                     from goal_topics gt join topics x on x.id = gt.topic_id where gt.goal_id = g.id), '[]') as extra_topics,
         (select count(*) from member_goals mg where mg.goal_id = g.id and mg.can)::int as can,
         (select count(*) from member_goals mg where mg.goal_id = g.id and mg.wants)::int as wants
    from goals g left join pillars p on p.id = g.pillar_id left join topics t on t.id = g.topic_id
    left join teams tm on tm.id = g.team_id left join kpis k on k.id = g.kpi_id`;

export async function listGoals(db: Db) {
  return db.query<GoalRow>(`${GOAL_SELECT} where g.archived_at is null order by g.kind, p.number nulls last, g.sort_order, g.number`);
}

export async function getGoal(db: Db, id: string) {
  const g = await db.one<GoalRow>(`${GOAL_SELECT} where g.id = $1`, [id]);
  if (!g) return null;
  const members = await db.query<{ id: string; name: string; function_title: string | null; team_name: string | null; can: boolean | null; wants: boolean | null; note: string | null }>(
    `select m.id, m.name, m.function_title, t.name as team_name, mg.can, mg.wants, mg.note
       from team_members m left join teams t on t.id = m.team_id left join member_goals mg on mg.member_id = m.id and mg.goal_id = $1
      where m.is_active order by (mg.can or mg.wants) is not true, t.sort_order nulls last, m.name`, [id]);
  return { g, members };
}

export type GoalLookups = Awaited<ReturnType<typeof goalLookups>>;
export async function goalLookups(db: Db) {
  const [teams, refs, kpis] = await Promise.all([
    listTeams(db),
    db.query<{ id: string; code: string; source: string; kind: string; title: string }>(`select id, code, source, kind, title from strategy_refs order by source, sort_order, code`),
    db.query<{ id: string; name: string }>(`select id, name from kpis where archived_at is null order by name`),
  ]);
  return { teams, refs, kpis };
}

/** Bijdragen-matrix: medewerkers × doelstellingen (alleen waar iets is aangegeven). */
export async function contributions(db: Db) {
  return db.query<{ member_id: string; goal_id: string; can: boolean; wants: boolean; note: string | null }>(
    `select member_id, goal_id, can, wants, note from member_goals`);
}

export type TeamSummary = TeamRow & { members: number; topics: number; projects_open: number; projects_running: number; goals: number; goals_team: number };
export async function teamSummaries(db: Db) {
  return db.query<TeamSummary>(
    `select t.id, t.code, t.name, t.icon, t.description, t.pillar_numbers, t.sort_order,
            (select count(*) from team_members m where m.team_id = t.id and m.is_active)::int as members,
            (select count(*) from topics x where x.team_id = t.id and x.archived_at is null and x.status not in ('Samengevoegd','Gesplitst'))::int as topics,
            (select count(*) from projects j where j.team_id = t.id and j.archived_at is null and j.status not in ('Afgerond','Geannuleerd'))::int as projects_open,
            (select count(*) from projects j where j.team_id = t.id and j.archived_at is null and j.status = 'In uitvoering')::int as projects_running,
            (select count(*) from goals g where g.team_id = t.id and g.archived_at is null)::int as goals,
            (select count(*) from goals g where g.team_id = t.id and g.archived_at is null and g.kind = 'Team & ontwikkeling')::int as goals_team
       from teams t order by t.sort_order, t.name`);
}

export async function teamDetail(db: Db, code: string) {
  const team = await db.one<TeamRow>(`select id, code, name, icon, description, pillar_numbers, sort_order from teams where code = $1`, [code]);
  if (!team) return null;
  const [members, topics, projects, goals] = await Promise.all([
    db.query<{ id: string; name: string; function_title: string | null; kind: string; topics: number; projects: number; can: number; wants: number }>(
      `select m.id, m.name, m.function_title, m.kind,
              (select count(*) from topics x where x.owner_name = m.name and x.archived_at is null)::int as topics,
              (select count(*) from projects j where j.lead_name = m.name and j.archived_at is null and j.status not in ('Afgerond','Geannuleerd'))::int as projects,
              (select count(*) from member_goals mg where mg.member_id = m.id and mg.can)::int as can,
              (select count(*) from member_goals mg where mg.member_id = m.id and mg.wants)::int as wants
         from team_members m where m.team_id = $1 and m.is_active order by m.kind desc, m.name`, [team.id]),
    db.query<{ id: string; code: string; title: string; pillar_number: number; owner_name: string | null; planned_quarter: string | null; level_now: number | null; level_target: number | null }>(
      `select x.id, x.code, x.title, p.number as pillar_number, x.owner_name, x.planned_quarter, x.level_now, x.level_target
         from topics x join pillars p on p.id = x.pillar_id where x.team_id = $1 and x.archived_at is null and x.status not in ('Samengevoegd','Gesplitst')
        order by p.number, string_to_array(x.code,'.')::int[]`, [team.id]),
    db.query<{ id: string; name: string; status: string; lead_name: string | null; end_date: string | null; pillar_number: number; planner_url: string | null }>(
      `select j.id, j.name, j.status, j.lead_name, j.end_date, p.number as pillar_number, j.planner_url
         from projects j join pillars p on p.id = j.primary_pillar_id where j.team_id = $1 and j.archived_at is null
        order by (j.status in ('Afgerond','Geannuleerd')), j.end_date nulls last, j.name`, [team.id]),
    db.query<{ id: string; number: string; title: string; kind: string; status: string; due: string | null; measure: string | null; target: string | null; pillar_number: number | null }>(
      `select g.id, g.number, g.title, g.kind, g.status, g.due, g.measure, g.target, p.number as pillar_number
         from goals g left join pillars p on p.id = g.pillar_id where g.team_id = $1 and g.archived_at is null order by g.kind, g.sort_order, g.number`, [team.id]),
  ]);
  return { team, members, topics, projects, goals };
}
