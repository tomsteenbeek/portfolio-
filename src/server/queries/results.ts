import type { Db } from "@/lib/db";

export type ResultRow = {
  id: string; title: string; description: string | null; year: number; quarter: number; original_year: number; original_quarter: number;
  pillar_id: string | null; pillar_number: number | null; pillar_title: string | null;
  theme_id: string | null; theme_code: string | null; theme_name: string | null;
  objective_id: string | null; objective_code: string | null; objective_title: string | null;
  scope_team_id: string | null; scope_team_name: string | null;
  owner_name: string | null; priority: string; status: string; success_criteria: string | null; progress_note: string | null; dependencies: string | null;
  achieved_on: string | null; is_focus: boolean; status_updated_at: string | null; updated_at: string;
  teams: { id: string; code: string; name: string }[];
};
export type MoveRow = { id: string; result_id: string; title: string; from_year: number; from_quarter: number; to_year: number; to_quarter: number; note: string | null; moved_at: string;
  pillar_id: string | null; theme_id: string | null };

const SELECT = `
  select r.id, r.title, r.description, r.year, r.quarter, r.original_year, r.original_quarter,
         r.pillar_id, p.number as pillar_number, p.title as pillar_title,
         r.theme_id, t.code as theme_code, t.name as theme_name,
         r.objective_id, o.code as objective_code, o.title as objective_title,
         r.scope_team_id, st.name as scope_team_name,
         r.owner_name, r.priority, r.status, r.success_criteria, r.progress_note, r.dependencies, r.achieved_on, r.is_focus, r.status_updated_at, r.updated_at,
         coalesce((select json_agg(json_build_object('id', tm.id, 'code', tm.code, 'name', tm.name) order by tm.sort_order)
                     from quarter_result_teams rt join teams tm on tm.id = rt.team_id where rt.result_id = r.id), '[]') as teams
    from quarter_results r left join pillars p on p.id = r.pillar_id left join dev_themes t on t.id = r.theme_id
    left join objectives o on o.id = r.objective_id left join teams st on st.id = r.scope_team_id`;

export async function listResults(db: Db, year?: number) {
  return db.query<ResultRow>(`${SELECT} where r.archived_at is null and ($1::int is null or r.year = $1)
    order by r.year, r.quarter, p.number nulls last, t.sort_order nulls last, r.is_focus desc, r.priority, r.sort_order, r.title`, [year ?? null]);
}

/** Doorgeschoven resultaten: waar ze oorspronkelijk stonden (voor de spoorweergave in het jaarplan). */
export async function listMoves(db: Db, year: number) {
  return db.query<MoveRow>(
    `select m.id, m.result_id, r.title, m.from_year, m.from_quarter, m.to_year, m.to_quarter, m.note, m.moved_at, r.pillar_id, r.theme_id
       from quarter_result_moves m join quarter_results r on r.id = m.result_id
      where r.archived_at is null and m.from_year = $1 order by m.moved_at`, [year]);
}

export async function getResult(db: Db, id: string) {
  const r = await db.one<ResultRow>(`${SELECT} where r.id = $1`, [id]);
  if (!r) return null;
  const moves = await db.query<MoveRow>(
    `select m.id, m.result_id, '' as title, m.from_year, m.from_quarter, m.to_year, m.to_quarter, m.note, m.moved_at, null as pillar_id, null as theme_id
       from quarter_result_moves m where m.result_id = $1 order by m.moved_at`, [id]);
  return { r, moves };
}

export type PlanContext = Awaited<ReturnType<typeof planContext>>;
/** Alles wat de jaarplanschermen nodig hebben om resultaten te tonen, filteren en invoeren. */
export async function planContext(db: Db) {
  const [pillars, themes, objectives, teams, settings, owners] = await Promise.all([
    db.query<{ id: string; number: number; title: string; short_title: string | null; objective: string; ambition_year: string | null }>(
      `select id, number, title, short_title, objective, ambition_year from pillars where archived_at is null order by number`),
    db.query<{ id: string; code: string; name: string; ambition: string | null; description: string | null }>(
      `select id, code, name, ambition, description from dev_themes where archived_at is null order by sort_order, code`),
    db.query<{ id: string; code: string; title: string; pillar_id: string | null; theme_id: string | null; desired_result: string | null; owner_name: string | null; due: string | null }>(
      `select id, code, title, pillar_id, theme_id, desired_result, owner_name, due from objectives where archived_at is null order by code`),
    db.query<{ id: string; code: string; name: string }>(`select id, code, name from teams order by sort_order`),
    db.query<{ key: string; value: unknown }>(`select key, value from settings where key in ('jaarplan.jaren','jaarplan.actief_jaar','teamontwikkeling.ambitie','organisatie.thema')`),
    db.query<{ name: string; function_title: string | null; kind: "Vast" | "Inhuur" }>(`select name, function_title, kind from team_members where is_active order by kind desc, sort_order, name`),
  ]);
  const s = Object.fromEntries(settings.map((x) => [x.key, x.value]));
  const years = Array.isArray(s["jaarplan.jaren"]) ? (s["jaarplan.jaren"] as number[]) : [2027];
  return {
    pillars, themes, objectives, teams, team: owners,
    years: [...new Set([...years, Number(s["jaarplan.actief_jaar"] ?? 2027)])].sort(),
    activeYear: Number(s["jaarplan.actief_jaar"] ?? 2027),
    teamAmbition: typeof s["teamontwikkeling.ambitie"] === "string" ? (s["teamontwikkeling.ambitie"] as string) : "",
  };
}

export const RESULT_STATUSES = ["Niet gestart", "Op koers", "Aandacht vereist", "Niet op koers", "Behaald", "Doorgeschoven", "Vervallen"] as const;

/** Samenvatting van een verzameling resultaten (Vervallen telt niet mee als vastgesteld). */
export function summarize(rows: { status: string }[]) {
  const set = rows.filter((r) => r.status !== "Vervallen");
  return {
    total: set.length,
    achieved: set.filter((r) => r.status === "Behaald").length,
    onTrack: set.filter((r) => r.status === "Op koers").length,
    attention: set.filter((r) => r.status === "Aandacht vereist" || r.status === "Niet op koers").length,
    notStarted: set.filter((r) => r.status === "Niet gestart").length,
  };
}

/** Status van een pijler of thema op basis van de onderliggende resultaten. */
export function rollup(rows: { status: string }[]) {
  const set = rows.filter((r) => !["Vervallen", "Doorgeschoven"].includes(r.status));
  if (!set.length) return null;
  if (set.some((r) => r.status === "Niet op koers")) return "Niet op koers";
  if (set.some((r) => r.status === "Aandacht vereist")) return "Aandacht vereist";
  if (set.every((r) => r.status === "Behaald")) return "Behaald";
  if (set.some((r) => r.status === "Op koers" || r.status === "Behaald")) return "Op koers";
  return "Niet gestart";
}

export function currentQuarter(d = new Date()) {
  return { year: d.getFullYear(), quarter: Math.floor(d.getMonth() / 3) + 1 };
}

export type ObjectiveDetail = {
  id: string; code: string; title: string; desired_result: string | null; owner_name: string | null; due: string | null;
  health: string; health_note: string | null; health_updated_at: string | null;
  pillar_id: string | null; pillar_number: number | null; pillar_title: string | null; theme_id: string | null; theme_code: string | null; theme_name: string | null;
};

/** Doelstelling (strategisch of teamontwikkeling) met onderwerpen en achtergrondresultaten. */
export async function getObjectiveDetail(db: Db, id: string) {
  const o = await db.one<ObjectiveDetail>(
    `select o.id, o.code, o.title, o.desired_result, o.owner_name, o.due, o.health, o.health_note, o.health_updated_at,
            o.pillar_id, p.number as pillar_number, p.title as pillar_title, o.theme_id, t.code as theme_code, t.name as theme_name
       from objectives o left join pillars p on p.id = o.pillar_id left join dev_themes t on t.id = o.theme_id where o.id = $1`, [id]);
  if (!o) return null;
  const [topics, goals] = await Promise.all([
    db.query<{ id: string; code: string; title: string }>(`select id, code, title from topics where objective_id = $1 and archived_at is null order by string_to_array(code,'.')::int[]`, [id]),
    db.query<{ id: string; title: string; status: string; measure: string | null; target: string | null }>(
      `select id, title, status, measure, target from goals where objective_id = $1 and archived_at is null order by number`, [id]),
  ]);
  return { o, topics, goals };
}

export type MeasurableRow = {
  id: string; number: string; title: string; measure: string | null; target: string | null; status: string; due: string | null;
  owner_names: string[]; objective_id: string | null; objective_code: string | null; objective_title: string | null;
  refs: { code: string; source: string; title: string }[];
  planned: { id: string; year: number; quarter: number; status: string }[];
  steps: StepRow[];
};

/** Operationeel tussenresultaat: concrete oplevering onder een meetbaar resultaat (één niveau, eigen eigenaar en kwartaal). */
export type StepRow = {
  id: string; goal_id: string; title: string; owner_name: string | null; year: number; quarter: number | null; status: string; note: string | null;
  goal_title?: string; pillar_id?: string | null; theme_id?: string | null; owner_team_id?: string | null;
};

const STEP_JSON = `coalesce((select json_agg(json_build_object('id', s.id, 'goal_id', s.goal_id, 'title', s.title, 'owner_name', s.owner_name, 'year', s.year,
  'quarter', s.quarter, 'status', s.status, 'note', s.note) order by s.year, s.quarter nulls last, s.sort_order, s.created_at)
  from goal_steps s where s.goal_id = g.id and s.archived_at is null), '[]')`;

/** Tussenresultaten in een jaar (voor de kwartaalweergave in het jaarplan), met het bovenliggende resultaat en het onderdeel. */
export async function listSteps(db: Db, year: number) {
  return db.query<StepRow>(
    `select s.id, s.goal_id, s.title, s.owner_name, s.year, s.quarter, s.status, s.note, g.title as goal_title,
            g.pillar_id, case when g.pillar_id is null then o.theme_id end as theme_id,
            (select m.team_id from team_members m where m.name = s.owner_name limit 1) as owner_team_id
       from goal_steps s join goals g on g.id = s.goal_id left join objectives o on o.id = g.objective_id
      where s.archived_at is null and g.archived_at is null and s.year = $1 and s.quarter is not null
      order by s.quarter, s.sort_order, s.created_at`, [year]);
}

/** Meetbare resultaten van een pijler of thema, met eigenaren, bronnen en de kwartalen waarin ze gepland staan. */
export async function listMeasurables(db: Db, part: { pillarId?: string; themeId?: string }) {
  return db.query<MeasurableRow>(
    `select g.id, g.number, g.title, g.measure, g.target, g.status, g.due, g.owner_names, g.objective_id, o.code as objective_code, o.title as objective_title,
            coalesce((select json_agg(json_build_object('code', r.code, 'source', r.source, 'title', r.title) order by r.source, r.sort_order)
                        from goal_refs gr join strategy_refs r on r.id = gr.ref_id where gr.goal_id = g.id), '[]') as refs,
            coalesce((select json_agg(json_build_object('id', q.id, 'year', q.year, 'quarter', q.quarter, 'status', q.status) order by q.year, q.quarter)
                        from quarter_results q where q.goal_id = g.id and q.archived_at is null), '[]') as planned,
            ${STEP_JSON} as steps
       from goals g left join objectives o on o.id = g.objective_id
      where g.archived_at is null and (($1::uuid is not null and g.pillar_id = $1) or ($2::uuid is not null and o.theme_id = $2))
      order by o.code nulls last, g.number`, [part.pillarId ?? null, part.themeId ?? null]);
}

/** Per pijler en per thema: aantal meetbare resultaten en hoeveel daarvan in een kwartaal zijn ingepland. */
export async function measurableCounts(db: Db) {
  const rows = await db.query<{ pillar_id: string | null; theme_id: string | null; total: number; planned: number }>(
    `select g.pillar_id, o.theme_id, count(*)::int as total,
            count(*) filter (where exists (select 1 from quarter_results q where q.goal_id = g.id and q.archived_at is null))::int as planned
       from goals g left join objectives o on o.id = g.objective_id
      where g.archived_at is null and (g.pillar_id is not null or o.theme_id is not null)
      group by g.pillar_id, o.theme_id`);
  const out: Record<string, { total: number; planned: number }> = {};
  for (const r of rows) {
    const k = (r.pillar_id ?? r.theme_id)!;
    out[k] = { total: (out[k]?.total ?? 0) + r.total, planned: (out[k]?.planned ?? 0) + r.planned };
  }
  return out;
}

/** Bronitems (A3, M&I, medewerkersinput) die bij een ontwikkelthema horen. */
export async function themeRefs(db: Db, code: string) {
  return db.query<{ id: string; source: string; kind: string; code: string; title: string; from_text: string | null; to_text: string | null }>(
    `select id, source, kind, code, title, from_text, to_text from strategy_refs where $1 = any(theme_codes) order by source, sort_order`, [code]);
}
