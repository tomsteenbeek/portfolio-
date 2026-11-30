import type { Db } from "@/lib/db";

/** Eén centraal portfolio: alle weergaven (tabel, bord, roadmap, per pijler/team, aandacht) gebruiken deze rij. */
export type PortfolioRow = {
  id: string; number: string; name: string; expected_result: string | null; description: string | null;
  pillar_id: string; pillar_number: number; pillar_title: string;
  objective_id: string | null; objective_code: string | null; objective_title: string | null;
  lead_name: string | null; team_id: string | null; team_code: string | null; team_name: string | null;
  contributing_teams: { id: string; code: string; name: string }[];
  priority: string | null; status: string; health: string; health_updated_at: string | null;
  health_problem: string | null; health_impact: string | null; health_action: string | null; health_owner: string | null; health_due: string | null;
  work_type: string | null; is_focus: boolean; focus_order: number | null;
  start_date: string | null; end_date: string | null; planner_url: string | null;
  next_milestone: { id: string; title: string; due_date: string } | null;
  milestones_open: number; updated_at: string;
};

const SELECT = `
  select j.id, j.number, j.name, j.expected_result, j.description,
         j.primary_pillar_id as pillar_id, p.number as pillar_number, p.title as pillar_title,
         j.objective_id, o.code as objective_code, o.title as objective_title,
         j.lead_name, j.team_id, tm.code as team_code, tm.name as team_name,
         coalesce((select json_agg(json_build_object('id', t2.id, 'code', t2.code, 'name', t2.name) order by t2.sort_order)
                     from project_teams pt join teams t2 on t2.id = pt.team_id where pt.project_id = j.id), '[]') as contributing_teams,
         j.priority, j.status, j.health, j.health_updated_at, j.health_problem, j.health_impact, j.health_action, j.health_owner, j.health_due,
         j.work_type, j.is_focus, j.focus_order, j.start_date, j.end_date, j.planner_url,
         (select json_build_object('id', m.id, 'title', m.title, 'due_date', m.due_date) from milestones m
           where m.project_id = j.id and m.status in ('Open','Verschoven') order by m.due_date limit 1) as next_milestone,
         (select count(*) from milestones m where m.project_id = j.id and m.status in ('Open','Verschoven'))::int as milestones_open,
         j.updated_at`;
const FROM = `
    from projects j join pillars p on p.id = j.primary_pillar_id
    left join objectives o on o.id = j.objective_id
    left join teams tm on tm.id = j.team_id`;

export async function listPortfolio(db: Db) {
  return db.query<PortfolioRow>(`${SELECT} ${FROM} where j.archived_at is null
    order by case j.priority when 'Now' then 1 when 'Next' then 2 when 'Later' then 3 when 'On hold' then 4 when 'Afgerond' then 5 else 6 end,
             p.number, j.end_date nulls last, j.name`);
}

export async function getPortfolioItem(db: Db, id: string) {
  const row = await db.one<PortfolioRow & { archived_at: string | null; secondary_pillars: number[]; topics: { id: string; code: string; title: string }[] }>(
    `${SELECT}, j.archived_at,
       coalesce((select array_agg(pp2.number order by pp2.number) from project_pillars pp join pillars pp2 on pp2.id = pp.pillar_id where pp.project_id = j.id), '{}') as secondary_pillars,
       coalesce((select json_agg(json_build_object('id', t.id, 'code', t.code, 'title', t.title) order by t.code) from project_topics pt join topics t on t.id = pt.topic_id where pt.project_id = j.id), '[]') as topics
     ${FROM} where j.id = $1`, [id]);
  if (!row) return null;
  const [milestones, risks, decisions, deps] = await Promise.all([
    db.query<{ id: string; title: string; due_date: string; status: string; achieved_on: string | null; description: string | null }>(
      `select id, title, due_date, status, achieved_on, description from milestones where project_id = $1 order by due_date`, [id]),
    db.query<{ id: string; number: string; title: string; score: number | null; stage: string }>(
      `select id, number, title, coalesce(residual_score, gross_score) as score, stage from risks where project_id = $1 and archived_at is null order by score desc nulls last`, [id]),
    db.query<{ id: string; number: string; subject: string; outcome: string; decision_date: string | null }>(
      `select id, number, subject, outcome, decision_date from decisions where project_id = $1 and archived_at is null order by created_at desc`, [id]),
    db.query<{ id: string; other_id: string; other_name: string; direction: string; kind: string; other_health: string; other_priority: string | null }>(
      `select d.id, o.id as other_id, o.name as other_name, 'afhankelijk van' as direction, d.kind, o.health as other_health, o.priority as other_priority
         from project_dependencies d join projects o on o.id = d.depends_on_project_id where d.project_id = $1
       union all
       select d.id, o.id, o.name, 'nodig voor', d.kind, o.health, o.priority
         from project_dependencies d join projects o on o.id = d.project_id where d.depends_on_project_id = $1`, [id]),
  ]);
  return { row, milestones, risks, decisions, deps };
}

export type ObjectiveRow = {
  id: string; code: string; title: string; desired_result: string | null; owner_name: string | null; due: string | null;
  health: string; health_note: string | null; health_updated_at: string | null;
  pillar_id: string; pillar_number: number; pillar_title: string;
  topics: number; projects_now: number; projects_next: number; projects_total: number; results: number; results_done: number;
};

export async function listObjectives(db: Db, pillarNumber?: number) {
  return db.query<ObjectiveRow>(
    `select o.id, o.code, o.title, o.desired_result, o.owner_name, o.due, o.health, o.health_note, o.health_updated_at,
            o.pillar_id, p.number as pillar_number, p.title as pillar_title,
            (select count(*) from topics t where t.objective_id = o.id and t.archived_at is null)::int as topics,
            (select count(*) from projects j where j.objective_id = o.id and j.archived_at is null and j.priority = 'Now')::int as projects_now,
            (select count(*) from projects j where j.objective_id = o.id and j.archived_at is null and j.priority = 'Next')::int as projects_next,
            (select count(*) from projects j where j.objective_id = o.id and j.archived_at is null and coalesce(j.priority,'') not in ('Afgerond','Niet uitvoeren'))::int as projects_total,
            (select count(*) from goals g where g.objective_id = o.id and g.archived_at is null)::int as results,
            (select count(*) from goals g where g.objective_id = o.id and g.archived_at is null and g.status = 'Behaald')::int as results_done
       from objectives o join pillars p on p.id = o.pillar_id
      where o.archived_at is null and ($1::int is null or p.number = $1)
      order by o.code`, [pillarNumber ?? null]);
}

export async function getObjective(db: Db, id: string) {
  const [o] = await db.query<ObjectiveRow>(
    `select o.id, o.code, o.title, o.desired_result, o.owner_name, o.due, o.health, o.health_note, o.health_updated_at,
            o.pillar_id, p.number as pillar_number, p.title as pillar_title, 0 as topics, 0 as projects_now, 0 as projects_next, 0 as projects_total, 0 as results, 0 as results_done
       from objectives o join pillars p on p.id = o.pillar_id where o.id = $1`, [id]);
  if (!o) return null;
  const [topics, results] = await Promise.all([
    db.query<{ id: string; code: string; title: string; owner_name: string | null }>(
      `select id, code, title, owner_name from topics where objective_id = $1 and archived_at is null order by string_to_array(code,'.')::int[]`, [id]),
    db.query<{ id: string; number: string; title: string; status: string; measure: string | null; target: string | null; due: string | null }>(
      `select id, number, title, status, measure, target, due from goals where objective_id = $1 and archived_at is null order by number`, [id]),
  ]);
  return { o, topics, results };
}

/** Status van een pijler of doelstelling uit de gezondheid van de actieve (Now) projecten. Geen beoordeling = grijs. */
export function rollupHealth(items: { health: string; priority: string | null }[]) {
  const now = items.filter((x) => x.priority === "Now");
  if (!now.length) return "grijs";
  if (now.some((x) => x.health === "rood")) return "rood";
  if (now.some((x) => x.health === "oranje")) return "oranje";
  if (now.every((x) => x.health === "groen")) return "groen";
  return "grijs";
}

/** Gegevens voor de homepage en de managementrapportage. */
export async function managementData(db: Db) {
  const [portfolio, objectives, decisions, risks, achieved, settings, teams] = await Promise.all([
    listPortfolio(db),
    listObjectives(db),
    db.query<{ id: string; number: string; subject: string; decision_body: string | null; project_id: string | null; created_at: string }>(
      `select id, number, subject, decision_body, project_id, created_at from decisions where outcome = 'Openstaand' and archived_at is null order by created_at`),
    db.query<{ id: string; number: string; title: string; score: number; project_id: string | null }>(
      `select id, number, title, coalesce(residual_score, gross_score) as score, project_id from risks
        where archived_at is null and stage <> 'Gesloten' and coalesce(residual_score, gross_score) >= 15 and not is_confidential order by score desc`),
    db.query<{ id: string; title: string; achieved_on: string; project_id: string; project_name: string; pillar_number: number }>(
      `select m.id, m.title, coalesce(m.achieved_on, m.due_date) as achieved_on, j.id as project_id, j.name as project_name, p.number as pillar_number
         from milestones m join projects j on j.id = m.project_id join pillars p on p.id = j.primary_pillar_id
        where m.status = 'Behaald' and coalesce(m.achieved_on, m.due_date) >= current_date - 120 order by achieved_on desc limit 8`),
    db.query<{ key: string; value: unknown }>(`select key, value from settings where key in ('organisatie.thema')`),
    db.query<{ id: string; code: string; name: string; wip_limit: number | null; now: number }>(
      `select t.id, t.code, t.name, t.wip_limit,
              (select count(*) from projects j where j.team_id = t.id and j.archived_at is null and j.priority = 'Now')::int as now
         from teams t order by t.sort_order`),
  ]);
  const year = new Date().getFullYear(), q = Math.floor(new Date().getMonth() / 3);
  const qStart = new Date(year, q * 3, 1).toISOString().slice(0, 10);
  return {
    portfolio, objectives, decisions, risks, achieved, teams,
    theme: String(Object.fromEntries(settings.map((s) => [s.key, s.value]))["organisatie.thema"] ?? ""),
    achievedThisQuarter: achieved.filter((a) => a.achieved_on >= qStart).length,
    overloaded: teams.filter((t) => t.wip_limit != null && t.now > t.wip_limit),
  };
}
