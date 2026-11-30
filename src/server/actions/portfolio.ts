import { z } from "zod";
import { withUser } from "@/lib/db";
import { requireUser } from "@/lib/auth/current-user";
import { formObject, run, type ActionResult } from "@/server/action";
import { HEALTH, PRIORITIES, RIT_TYPES, OBJECTIVE_DUE } from "@/lib/domain";

const uuid = z.string().uuid();
const optText = (max = 5000) => z.string().max(max, "Te lang").nullable().optional();
const optDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ongeldige datum").nullable().optional();
const MAX_FOCUS = 5;

/** Prioriteit verplaatsen (prioriteitenbord). Afgerond/Niet uitvoeren halen het project ook uit de focus. */
export async function setPriority(id: string, priority: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const p = z.enum(PRIORITIES).parse(priority);
    await withUser(user.id, (db) => db.query(
      `update projects set priority = $2,
              is_focus = case when $2 in ('Afgerond','Niet uitvoeren') then false else is_focus end,
              status = case when $2 = 'Afgerond' then 'Afgerond' when $2 = 'Niet uitvoeren' then 'Geannuleerd' when $2 = 'On hold' then 'Gepauzeerd'
                            when $2 = 'Now' and status in ('Idee','Gepland','Gepauzeerd') then 'In uitvoering' else status end
        where id = $1`, [uuid.parse(id), p]));
    return { ok: true, message: `Prioriteit: ${p}` };
  });
}

/** Project wel/niet als ‘huidige focus’ (maximaal 5). */
export async function setFocus(id: string, focus: boolean): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    return withUser(user.id, async (db) => {
      if (focus) {
        const n = await db.one<{ n: number }>(`select count(*)::int as n from projects where is_focus and archived_at is null and id <> $1`, [uuid.parse(id)]);
        if ((n?.n ?? 0) >= MAX_FOCUS) return { ok: false, error: `Er zijn al ${MAX_FOCUS} focusprojecten. Haal er eerst één uit de focus.` };
        await db.query(`update projects set is_focus = true, focus_order = (select coalesce(max(focus_order),0)+1 from projects where is_focus) where id = $1`, [id]);
      } else {
        await db.query(`update projects set is_focus = false, focus_order = null where id = $1`, [uuid.parse(id)]);
      }
      return { ok: true, message: focus ? "Toegevoegd aan de huidige focus" : "Uit de focus gehaald" };
    });
  });
}

const healthSchema = z.object({
  id: uuid,
  health: z.enum(HEALTH),
  health_problem: optText(1000), health_impact: optText(1000), health_action: optText(1000),
  health_owner: optText(120), health_due: optDate,
}).refine((d) => !["oranje", "rood"].includes(d.health) || (d.health_problem?.trim() && d.health_action?.trim()),
  { message: "Bij oranje of rood: beschrijf het probleem en de benodigde actie", path: ["health_problem"] });

/** Projectgezondheid bijwerken; de datum van de laatste beoordeling wordt vastgelegd. */
export async function saveHealth(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = healthSchema.parse(formObject(fd));
    await withUser(user.id, (db) => db.query(
      `update projects set health = $2, health_problem = $3, health_impact = $4, health_action = $5, health_owner = $6, health_due = $7, health_updated_at = now() where id = $1`,
      [d.id, d.health, d.health_problem ?? null, d.health_impact ?? null, d.health_action ?? null, d.health_owner ?? null, d.health_due ?? null]));
    return { ok: true, message: "Gezondheid bijgewerkt" };
  });
}

const msSchema = z.object({
  id: uuid.optional(), project_id: uuid,
  title: z.string().min(2, "Titel is verplicht").max(200),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Datum is verplicht"),
  description: optText(1000),
});

export async function saveMilestone(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = msSchema.parse(formObject(fd));
    await withUser(user.id, (db) => d.id
      ? db.query(`update milestones set title = $2, due_date = $3, description = $4 where id = $1`, [d.id, d.title, d.due_date, d.description ?? null])
      : db.query(`insert into milestones(project_id, title, due_date, description) values ($1,$2,$3,$4)`, [d.project_id, d.title, d.due_date, d.description ?? null]));
    return { ok: true, message: "Mijlpaal opgeslagen" };
  });
}

/** Mijlpaal behaald (vandaag), gemist, verschoven of weer open. */
export async function setMilestoneStatus(id: string, status: "Open" | "Behaald" | "Gemist" | "Verschoven"): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const s = z.enum(["Open", "Behaald", "Gemist", "Verschoven"]).parse(status);
    await withUser(user.id, (db) => db.query(
      `update milestones set status = $2, achieved_on = case when $2 = 'Behaald' then coalesce(achieved_on, current_date) else null end where id = $1`, [uuid.parse(id), s]));
    return { ok: true, message: `Mijlpaal: ${s}` };
  });
}

const portfolioSchema = z.object({
  id: uuid,
  objective_id: uuid.nullable().optional(),
  expected_result: optText(2000),
  priority: z.enum(PRIORITIES),
  work_type: z.enum(RIT_TYPES).nullable().optional(),
});

/** Portfolio-eigenschappen van een project: doelstelling, beoogd resultaat, prioriteit, type werk, bijdragende teams. */
export async function savePortfolioFields(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = portfolioSchema.parse(formObject(fd));
    const teams = fd.getAll("contributing_teams").map(String).filter((x) => uuid.safeParse(x).success);
    await withUser(user.id, async (db) => {
      await db.batch([
        { q: `update projects set objective_id = $2, expected_result = $3, priority = $4, work_type = $5,
                 primary_pillar_id = coalesce((select pillar_id from objectives where id = $2), primary_pillar_id) where id = $1`,
          params: [d.id, d.objective_id ?? null, d.expected_result ?? null, d.priority, d.work_type ?? null] },
        { q: `delete from project_teams where project_id = $1`, params: [d.id] },
        ...teams.map((t) => ({ q: `insert into project_teams(project_id, team_id) select $1, $2 where $2 <> coalesce((select team_id from projects where id = $1), '00000000-0000-0000-0000-000000000000'::uuid)`, params: [d.id, t] })),
      ]);
    });
    return { ok: true, message: "Opgeslagen" };
  });
}

const objectiveSchema = z.object({
  id: uuid,
  title: z.string().min(5, "Titel is verplicht").max(300),
  desired_result: optText(3000),
  owner_name: optText(120),
  due: z.enum(OBJECTIVE_DUE).nullable().optional(),
  health: z.enum(HEALTH),
  health_note: optText(2000),
});

export async function saveObjective(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = objectiveSchema.parse(formObject(fd));
    await withUser(user.id, (db) => db.query(
      `update objectives set title = $2, desired_result = $3, owner_name = $4, due = $5,
              health_updated_at = case when health is distinct from $6 or health_note is distinct from $7 then now() else health_updated_at end,
              health = $6, health_note = $7, updated_at = now() where id = $1`,
      [d.id, d.title, d.desired_result ?? null, d.owner_name ?? null, d.due ?? null, d.health, d.health_note ?? null]));
    return { ok: true, message: "Doelstelling opgeslagen" };
  });
}

const capSchema = z.object({
  team_id: uuid, year: z.coerce.number().int().min(2025).max(2035), quarter: z.coerce.number().int().min(1).max(4),
  work_type: z.enum(RIT_TYPES),
  available_fte: z.preprocess((v) => (v == null || v === "" ? null : Number(String(v).replace(",", "."))), z.number().min(0).max(99).nullable()),
  required_fte: z.preprocess((v) => (v == null || v === "" ? null : Number(String(v).replace(",", "."))), z.number().min(0).max(99).nullable()),
  source_note: optText(500),
});

/** Capaciteitsraming per team, kwartaal en soort werk. Leeg = onbekend (geen 0). */
export async function saveCapacity(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const d = capSchema.parse(formObject(fd));
    await withUser(user.id, (db) => db.query(
      `insert into capacity_estimates(team_id, year, quarter, work_type, available_fte, required_fte, source_note) values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (team_id, year, quarter, work_type) do update set available_fte = excluded.available_fte, required_fte = excluded.required_fte,
         source_note = excluded.source_note, updated_at = now()`,
      [d.team_id, d.year, d.quarter, d.work_type, d.available_fte, d.required_fte, d.source_note ?? null]));
    return { ok: true, message: "Raming opgeslagen" };
  });
}
