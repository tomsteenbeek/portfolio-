import { z } from "zod";
import { withUser } from "@/lib/db";
import { requireUser } from "@/lib/auth/current-user";
import { formObject, run, type ActionResult } from "@/server/action";
import { GOAL_DUE, GOAL_KINDS, GOAL_STATUSES, REF_SOURCES } from "@/lib/domain";

const uuid = z.string().uuid();
const t = (max = 5000) => z.string().max(max, "Te lang").nullable().optional();

const goalSchema = z.object({
  title: z.string({ message: "Titel is verplicht" }).min(2, "Titel is verplicht").max(300),
  description: t(),
  kind: z.enum(GOAL_KINDS),
  pillar_id: uuid.nullable().optional(),
  topic_id: uuid.nullable().optional(),
  team_id: uuid.nullable().optional(),
  measure: t(1000),
  baseline: t(1000),
  target: t(1000),
  due: z.enum(GOAL_DUE).nullable().optional(),
  status: z.enum(GOAL_STATUSES),
  owner_name: t(120),
  kpi_id: uuid.nullable().optional(),
  source_note: t(2000),
});
const FIELDS = ["title", "description", "kind", "pillar_id", "topic_id", "team_id", "measure", "baseline", "target", "due", "status", "owner_name", "kpi_id", "source_note"] as const;

/** Doelstelling vastleggen, inclusief bronnen (A3, M&I, medewerkersinput) en extra onderwerpen. */
export async function saveGoal(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const raw = formObject(fd);
    const d = goalSchema.parse(raw);
    const refs = fd.getAll("refs").map(String).filter((x) => uuid.safeParse(x).success);
    const topics = fd.getAll("extra_topics").map(String).filter((x) => uuid.safeParse(x).success && x !== d.topic_id);
    return withUser(user.id, async (db) => {
      // Onderwerp gekozen zonder pijler: neem de pijler van het onderwerp over
      if (d.topic_id && !d.pillar_id) {
        const tp = await db.one<{ pillar_id: string }>(`select pillar_id from topics where id = $1`, [d.topic_id]);
        d.pillar_id = tp?.pillar_id ?? null;
      }
      let id = raw.id;
      if (id) {
        const r = await db.one<{ id: string }>(`update goals set ${FIELDS.map((f, i) => `${f} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1 returning id`,
          [uuid.parse(id), ...FIELDS.map((f) => d[f] ?? null)]);
        if (!r) return { ok: false, error: "Doelstelling niet gevonden." };
      } else {
        const r = await db.one<{ id: string }>(`insert into goals(${FIELDS.join(",")}) values (${FIELDS.map((_, i) => `$${i + 1}`).join(",")}) returning id`,
          FIELDS.map((f) => d[f] ?? null));
        id = r!.id;
      }
      await db.batch([
        { q: `delete from goal_refs where goal_id = $1`, params: [id] },
        ...refs.map((r) => ({ q: `insert into goal_refs(goal_id, ref_id) values ($1,$2)`, params: [id, r] })),
        { q: `delete from goal_topics where goal_id = $1`, params: [id] },
        ...topics.map((x) => ({ q: `insert into goal_topics(goal_id, topic_id) values ($1,$2)`, params: [id, x] })),
      ]);
      return { ok: true, message: "Doelstelling opgeslagen", redirect: raw.id ? undefined : `/doelen/detail?id=${id}` };
    });
  });
}

export async function setGoalStatus(id: string, status: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    await withUser(user.id, (db) => db.query(`update goals set status = $2, updated_at = now() where id = $1`, [uuid.parse(id), z.enum(GOAL_STATUSES).parse(status)]));
    return { ok: true, message: `Status: ${status}` };
  });
}

export async function archiveGoal(id: string): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    await withUser(user.id, (db) => db.query(`update goals set archived_at = now() where id = $1`, [uuid.parse(id)]));
    return { ok: true, message: "Doelstelling gearchiveerd", redirect: "/doelen" };
  });
}

/** Wat kan en wil een medewerker bijdragen aan een doelstelling. Beide uit = vervalt. */
export async function setContribution(memberId: string, goalId: string, can: boolean, wants: boolean, note?: string | null): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const m = uuid.parse(memberId), g = uuid.parse(goalId);
    const n = z.string().max(500).nullable().parse(note?.trim() || null);
    await withUser(user.id, (db) => (can || wants)
      ? db.query(`insert into member_goals(member_id, goal_id, can, wants, note) values ($1,$2,$3,$4,$5)
                  on conflict (member_id, goal_id) do update set can = excluded.can, wants = excluded.wants,
                  note = coalesce(excluded.note, member_goals.note), updated_at = now()`, [m, g, can, wants, n])
      : db.query(`delete from member_goals where member_id = $1 and goal_id = $2`, [m, g]));
    return { ok: true, message: "Bijdrage bijgewerkt" };
  });
}

const refSchema = z.object({
  source: z.enum(REF_SOURCES),
  kind: z.enum(["A3-doel", "Speerpunt", "Van-naar", "Werkpakket", "Bevinding", "Thema"]),
  code: z.string().min(1, "Code is verplicht").max(40),
  title: z.string().min(2, "Titel is verplicht").max(300),
  description: t(),
  from_text: t(1000),
  to_text: t(1000),
});

/** Bronitem (A3-doel, M&I-werkpakket, van-naar-thema, …) toevoegen of wijzigen. */
export async function saveRef(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const raw = formObject(fd);
    const d = refSchema.parse(raw);
    const pillars = fd.getAll("pillar_numbers").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);
    await withUser(user.id, (db) => raw.id
      ? db.query(`update strategy_refs set source=$2, kind=$3, code=$4, title=$5, description=$6, from_text=$7, to_text=$8, pillar_numbers=$9, updated_at=now() where id=$1`,
          [uuid.parse(raw.id), d.source, d.kind, d.code, d.title, d.description ?? null, d.from_text ?? null, d.to_text ?? null, pillars])
      : db.query(`insert into strategy_refs(source, kind, code, title, description, from_text, to_text, pillar_numbers, sort_order)
                  values ($1,$2,$3,$4,$5,$6,$7,$8,(select coalesce(max(sort_order),0)+1 from strategy_refs))`,
          [d.source, d.kind, d.code, d.title, d.description ?? null, d.from_text ?? null, d.to_text ?? null, pillars]));
    return { ok: true, message: "Bron opgeslagen" };
  });
}

/** Team: omschrijving en pijlers aanpassen. */
export async function saveTeam(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const raw = formObject(fd);
    const d = z.object({ id: uuid, name: z.string().min(2).max(80), description: t(1000), expertise: t(1000),
      wip_limit: z.preprocess((v) => (v == null || v === "" ? null : Number(v)), z.number().int().min(1).max(50).nullable()).optional() }).parse(raw);
    const pillars = fd.getAll("pillar_numbers").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);
    await withUser(user.id, (db) => db.query(`update teams set name = $2, description = $3, pillar_numbers = $4, expertise = $5, wip_limit = $6, updated_at = now() where id = $1`,
      [d.id, d.name, d.description ?? null, pillars, d.expertise ?? null, d.wip_limit ?? null]));
    return { ok: true, message: "Team opgeslagen" };
  });
}

/** Onderwerpen of projecten aan een team koppelen (bulk). */
export async function setTeamFor(kind: "topics" | "projects", ids: string[], teamId: string | null): Promise<ActionResult> {
  return run(async () => {
    const user = await requireUser();
    const list = z.array(uuid).min(1).parse(ids);
    const tid = teamId ? uuid.parse(teamId) : null;
    const table = kind === "topics" ? "topics" : "projects";
    await withUser(user.id, (db) => db.query(`update ${table} set team_id = $2 where id = any($1::uuid[])`, [list, tid]));
    return { ok: true, message: `${list.length} bijgewerkt` };
  });
}
