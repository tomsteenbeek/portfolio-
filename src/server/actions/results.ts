import { z } from "zod";
import { withUser } from "@/lib/db";
import { requireUser } from "@/lib/auth/current-user";
import { formObject, run, type ActionResult } from "@/server/action";
import { RESULT_STATUSES } from "@/server/queries/results";
import { STEP_STATUSES } from "@/lib/domain";

const uuid = z.string().uuid();
const opt = (max = 3000) => z.string().max(max, "Te lang").nullable().optional();
const MAX_FOCUS = 5;

/** Onderdeel = "p:<pijler-id>" of "t:<thema-id>"; een gekozen doelstelling bepaalt het onderdeel. */
const resultSchema = z.object({
  id: uuid.optional(),
  title: z.string({ message: "Titel is verplicht" }).min(3, "Formuleer het resultaat (minimaal 3 tekens)").max(200),
  part: z.string().regex(/^[pt]:[0-9a-f-]{36}$/, "Kies een pijler of ontwikkelthema").nullable().optional(),
  objective_id: uuid.nullable().optional(),
  period: z.string().regex(/^\d{4}-Q[1-4]$/, "Kies een kwartaal"),
  owner_name: opt(120),
  status: z.enum(RESULT_STATUSES).optional(),
  description: opt(), success_criteria: opt(), progress_note: opt(), dependencies: opt(),
  priority: z.enum(["Hoog", "Normaal"]).optional(),
  scope_team_id: uuid.nullable().optional(),
});

/** Kwartaalresultaat toevoegen of wijzigen. Verplicht: titel, kwartaal en pijler/thema (of doelstelling). */
export async function saveResult(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = resultSchema.parse(formObject(fd));
    const teams = fd.getAll("teams").map(String).filter((x) => uuid.safeParse(x).success);
    const [y, q] = d.period.split("-Q").map(Number);
    return withUser(user.id, async (db) => {
      let pillar: string | null = null, theme: string | null = null;
      if (d.objective_id) {
        const o = await db.one<{ pillar_id: string | null; theme_id: string | null }>(`select pillar_id, theme_id from objectives where id = $1`, [d.objective_id]);
        pillar = o?.pillar_id ?? null; theme = o?.theme_id ?? null;
      }
      if (!pillar && !theme && d.part) { if (d.part.startsWith("p:")) pillar = d.part.slice(2); else theme = d.part.slice(2); }
      if (!pillar && !theme) return { ok: false, error: "Kies een pijler of ontwikkelthema.", fieldErrors: { part: "Kies een pijler of ontwikkelthema" } };
      const status = d.status ?? "Niet gestart";
      const fields = [d.title, d.description ?? null, pillar, theme, d.objective_id ?? null, d.owner_name ?? null, status,
        d.success_criteria ?? null, d.progress_note ?? null, d.dependencies ?? null, d.priority ?? "Normaal", d.scope_team_id ?? null];
      let id = d.id;
      if (id) {
        const cur = await db.one<{ year: number; quarter: number; status: string }>(`select year, quarter, status from quarter_results where id = $1`, [id]);
        if (!cur) return { ok: false, error: "Resultaat niet gevonden." };
        await db.batch([
          ...(cur.year !== y || cur.quarter !== q ? [{ q: `insert into quarter_result_moves(result_id, from_year, from_quarter, to_year, to_quarter, note) values ($1,$2,$3,$4,$5,$6)`,
            params: [id, cur.year, cur.quarter, y, q, d.progress_note ?? null] }] : []),
          { q: `update quarter_results set title=$2, description=$3, pillar_id=$4, theme_id=$5, objective_id=$6, owner_name=$7, status=$8,
                  success_criteria=$9, progress_note=$10, dependencies=$11, priority=$12, scope_team_id=$13, year=$14, quarter=$15,
                  achieved_on = case when $8 = 'Behaald' then coalesce(achieved_on, current_date) else null end,
                  status_updated_at = case when status is distinct from $8 or progress_note is distinct from $10 then now() else status_updated_at end,
                  updated_at = now() where id = $1`, params: [id, ...fields, y, q] },
          { q: `delete from quarter_result_teams where result_id = $1`, params: [id] },
          ...teams.map((t) => ({ q: `insert into quarter_result_teams(result_id, team_id) values ($1,$2)`, params: [id, t] })),
        ]);
      } else {
        const r = await db.one<{ id: string }>(
          `insert into quarter_results(title, description, pillar_id, theme_id, objective_id, owner_name, status, success_criteria, progress_note, dependencies, priority, scope_team_id,
             year, quarter, original_year, original_quarter, achieved_on, status_updated_at)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$13,$14, case when $7 = 'Behaald' then current_date end, now()) returning id`, [...fields, y, q]);
        id = r!.id;
        if (teams.length) await db.batch(teams.map((t) => ({ q: `insert into quarter_result_teams(result_id, team_id) values ($1,$2)`, params: [id, t] })));
      }
      return { ok: true, message: d.id ? "Resultaat opgeslagen" : "Resultaat toegevoegd" };
    });
  });
}

/** Snel bijwerken: status en toelichting (binnen een minuut). Behaald = vandaag behaald, tenzij al eerder vastgelegd. */
export async function updateResultStatus(id: string, status: string, note?: string | null): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const s = z.enum(RESULT_STATUSES).parse(status);
    const n = note === undefined ? undefined : z.string().max(3000).nullable().parse(note?.trim() || null);
    await withUser(user.id, (db) => db.query(
      `update quarter_results set status = $2, progress_note = case when $3::boolean then $4 else progress_note end,
              achieved_on = case when $2 = 'Behaald' then coalesce(achieved_on, current_date) else null end,
              status_updated_at = now(), updated_at = now() where id = $1`, [uuid.parse(id), s, n !== undefined, n ?? null]));
    return { ok: true, message: `Status: ${s}` };
  });
}

/** Resultaat naar een ander kwartaal verplaatsen; de verplaatsing en de oorspronkelijke planning blijven bewaard. */
export async function moveResult(id: string, period: string, note?: string | null): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const [y, q] = z.string().regex(/^\d{4}-Q[1-4]$/).parse(period).split("-Q").map(Number);
    return withUser(user.id, async (db) => {
      const cur = await db.one<{ year: number; quarter: number; status: string }>(`select year, quarter, status from quarter_results where id = $1`, [uuid.parse(id)]);
      if (!cur) return { ok: false, error: "Resultaat niet gevonden." };
      if (cur.year === y && cur.quarter === q) return { ok: true, message: "Kwartaal ongewijzigd" };
      await db.batch([
        { q: `insert into quarter_result_moves(result_id, from_year, from_quarter, to_year, to_quarter, note) values ($1,$2,$3,$4,$5,$6)`, params: [id, cur.year, cur.quarter, y, q, note?.trim() || null] },
        { q: `update quarter_results set year = $2, quarter = $3, is_focus = false,
                status = case when status in ('Doorgeschoven','Behaald') then 'Niet gestart' else status end, achieved_on = null,
                status_updated_at = now(), updated_at = now() where id = $1`, params: [id, y, q] },
      ]);
      return { ok: true, message: `Verplaatst naar Q${q} ${y}` };
    });
  });
}

/** Focusresultaat voor het kwartaal (maximaal 5 per kwartaal). */
export async function setResultFocus(id: string, focus: boolean): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    return withUser(user.id, async (db) => {
      if (focus) {
        const n = await db.one<{ n: number }>(
          `select count(*)::int as n from quarter_results r, quarter_results me where me.id = $1 and r.year = me.year and r.quarter = me.quarter and r.is_focus and r.id <> me.id and r.archived_at is null`, [uuid.parse(id)]);
        if ((n?.n ?? 0) >= MAX_FOCUS) return { ok: false, error: `Dit kwartaal heeft al ${MAX_FOCUS} focusresultaten.` };
      }
      await db.query(`update quarter_results set is_focus = $2 where id = $1`, [uuid.parse(id), focus]);
      return { ok: true, message: focus ? "Toegevoegd aan de focus van het kwartaal" : "Uit de focus gehaald" };
    });
  });
}

export async function archiveResult(id: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    await withUser(user.id, (db) => db.query(`update quarter_results set archived_at = now() where id = $1`, [uuid.parse(id)]));
    return { ok: true, message: "Resultaat verwijderd uit het jaarplan (gearchiveerd)" };
  });
}

/** Nieuwe doelstelling onder een pijler of ontwikkelthema; de code volgt automatisch (bv. 4.E of T2.B). */
export async function createObjective(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = z.object({ part: z.string().regex(/^[pt]:[0-9a-f-]{36}$/, "Kies een pijler of thema"), title: z.string().min(5, "Formuleer de doelstelling").max(300),
      desired_result: opt(), owner_name: opt(120) }).parse(formObject(fd));
    const isP = d.part.startsWith("p:"), ref = d.part.slice(2);
    await withUser(user.id, async (db) => {
      const pre = await db.one<{ prefix: string; n: number }>(isP
        ? `select p.number::text as prefix, (select count(*) from objectives o where o.pillar_id = p.id)::int as n from pillars p where p.id = $1`
        : `select t.code as prefix, (select count(*) from objectives o where o.theme_id = t.id)::int as n from dev_themes t where t.id = $1`, [ref]);
      if (!pre) throw new Error("Onderdeel niet gevonden");
      await db.query(`insert into objectives(code, ${isP ? "pillar_id" : "theme_id"}, title, desired_result, owner_name, sort_order) values ($1,$2,$3,$4,$5,$6)`,
        [`${pre.prefix}.${String.fromCharCode(65 + pre.n)}`, ref, d.title, d.desired_result ?? null, d.owner_name ?? null, 100 + pre.n]);
    });
    return { ok: true, message: "Doelstelling toegevoegd" };
  });
}

/** Ontwikkelthema toevoegen of wijzigen. */
export async function saveTheme(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = z.object({ id: uuid.optional(), name: z.string().min(2, "Naam is verplicht").max(120), ambition: opt(1000), description: opt(2000) }).parse(formObject(fd));
    await withUser(user.id, async (db) => {
      if (d.id) await db.query(`update dev_themes set name = $2, ambition = $3, description = $4, updated_at = now() where id = $1`, [d.id, d.name, d.ambition ?? null, d.description ?? null]);
      else await db.query(`insert into dev_themes(code, name, ambition, description, sort_order)
        values ('T' || ((select coalesce(max(substring(code from 2)::int), 0) + 1 from dev_themes)), $1, $2, $3, (select coalesce(max(sort_order),0)+1 from dev_themes))`, [d.name, d.ambition ?? null, d.description ?? null]);
    });
    return { ok: true, message: "Thema opgeslagen" };
  });
}

/** Overkoepelende ambitie voor team- en afdelingsontwikkeling. */
export async function saveTeamAmbition(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const v = z.string().max(1000).parse(String(fd.get("ambition") ?? "").trim());
    await withUser(user.id, (db) => db.query(`update settings set value = to_jsonb($1::text), updated_at = now() where key = 'teamontwikkeling.ambitie'`, [v]));
    return { ok: true, message: "Ambitie opgeslagen" };
  });
}

/** Jaarplan voor een volgend jaar aanmaken (het jaar wordt kiesbaar; doelstellingen lopen door). */
export async function addPlanYear(year: number): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const y = z.number().int().min(2024).max(2040).parse(year);
    await withUser(user.id, (db) => db.query(
      `update settings set value = (select to_jsonb(array_agg(distinct v order by v)) from (select jsonb_array_elements(value)::int as v union select $1) x), updated_at = now()
        where key = 'jaarplan.jaren'`, [y]));
    return { ok: true, message: `Jaarplan ${y} aangemaakt` };
  });
}

/** Meetbaar resultaat inplannen in een kwartaal: maakt een kwartaalresultaat dat ernaar verwijst. */
export async function planMeasurable(goalId: string, period: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const [y, q] = z.string().regex(/^\d{4}-Q[1-4]$/, "Kies een kwartaal").parse(period).split("-Q").map(Number);
    return withUser(user.id, async (db) => {
      const g = await db.one<{ title: string; pillar_id: string | null; objective_id: string | null; theme_id: string | null; owner: string | null; criteria: string | null }>(
        `select g.title, g.pillar_id, g.objective_id, o.theme_id, g.owner_names[1] as owner,
                case when g.measure is not null then g.measure || coalesce(' → ' || g.target, '') end as criteria
           from goals g left join objectives o on o.id = g.objective_id where g.id = $1`, [uuid.parse(goalId)]);
      if (!g) return { ok: false, error: "Meetbaar resultaat niet gevonden." };
      const pillar = g.pillar_id ?? null, theme = pillar ? null : g.theme_id;
      if (!pillar && !theme) return { ok: false, error: "Dit meetbare resultaat hoort nog niet bij een pijler of thema." };
      const dup = await db.one<{ id: string }>(`select id from quarter_results where goal_id = $1 and year = $2 and quarter = $3 and archived_at is null`, [goalId, y, q]);
      if (dup) return { ok: false, error: `Staat al gepland in Q${q} ${y}.` };
      await db.query(
        `insert into quarter_results(title, goal_id, pillar_id, theme_id, objective_id, owner_name, success_criteria, year, quarter, original_year, original_quarter, status_updated_at)
         values (left($1, 200), $2, $3, $4, $5, $6, $7, $8, $9, $8, $9, now())`, [g.title, goalId, pillar, theme, g.objective_id, g.owner, g.criteria, y, q]);
      return { ok: true, message: `Gepland in Q${q} ${y}` };
    });
  });
}

/** Eigenaren van een meetbaar resultaat (meerdere mogelijk; de eerste is de hoofdeigenaar). */
export async function setMeasurableOwners(goalId: string, names: string[]): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const list = z.array(z.string().trim().min(1).max(120)).max(10).parse([...new Set(names)]);
    await withUser(user.id, (db) => db.batch([
      { q: `update goals set owner_names = $2, owner_name = $3, updated_at = now() where id = $1`, params: [uuid.parse(goalId), list, list[0] ?? null] },
      // geplande kwartaalresultaten zonder verantwoordelijke krijgen de hoofdeigenaar
      { q: `update quarter_results set owner_name = $2 where goal_id = $1 and owner_name is null and $2::text is not null`, params: [goalId, list[0] ?? null] },
    ]));
    return { ok: true, message: "Eigenaren bijgewerkt" };
  });
}

const stepSchema = z.object({
  id: uuid.optional(),
  goal_id: uuid,
  title: z.string({ message: "Naam is verplicht" }).trim().min(3, "Geef het tussenresultaat een naam (minimaal 3 tekens)").max(200),
  owner_name: opt(120),
  year: z.coerce.number().int().min(2024).max(2040),
  quarter: z.coerce.number().int().min(1).max(4).nullable().optional(),  // leeg = nog niet gepland
  status: z.enum(STEP_STATUSES).optional(),
  note: opt(2000),
});

/** Operationeel tussenresultaat toevoegen of wijzigen (optioneel onder een meetbaar resultaat; niet verder onder te verdelen). */
export async function saveStep(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = stepSchema.parse(formObject(fd));
    const q = d.quarter ?? null;
    const vals = [d.title, d.owner_name || null, d.year, q, d.status ?? "Niet gestart", d.note || null];
    await withUser(user.id, (db) => d.id
      ? db.query(`update goal_steps set title = $2, owner_name = $3, year = $4, quarter = $5, status = $6, note = $7, updated_at = now() where id = $1 and goal_id = $8`, [d.id, ...vals, d.goal_id])
      : db.query(`insert into goal_steps(goal_id, title, owner_name, year, quarter, status, note, sort_order)
                  values ($1, $2, $3, $4, $5, $6, $7, (select coalesce(max(sort_order), 0) + 1 from goal_steps where goal_id = $1))`, [d.goal_id, ...vals]));
    return { ok: true, message: d.id ? "Tussenresultaat bijgewerkt" : "Tussenresultaat toegevoegd" };
  });
}

/** Alleen de status van een tussenresultaat wijzigen. */
export async function updateStepStatus(id: string, status: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    await withUser(user.id, (db) => db.query(`update goal_steps set status = $2, updated_at = now() where id = $1`, [uuid.parse(id), z.enum(STEP_STATUSES).parse(status)]));
    return { ok: true, message: `Status: ${status}` };
  });
}

/** Tussenresultaat verwijderen uit de weergave (gearchiveerd; blijft herleidbaar in de database). */
export async function archiveStep(id: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    await withUser(user.id, (db) => db.query(`update goal_steps set archived_at = now(), updated_at = now() where id = $1`, [uuid.parse(id)]));
    return { ok: true, message: "Tussenresultaat verwijderd" };
  });
}
