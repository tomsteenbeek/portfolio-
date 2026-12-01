/**
 * Idempotente seed. Veilig om herhaald uit te voeren: bestaande records
 * (op unieke sleutel) worden niet overschreven.
 *
 *   npm run db:seed            # basisinhoud + fictieve ontwikkelgebruikers
 *   SEED_DEV_USERS=false npm run db:seed   # zonder fictieve gebruikers (test/productie)
 */
import { dbClient } from "./connect";
import { loadEnv } from "./env";
import {
  DEFAULT_SETTINGS,
  DEV_USERS,
  DISCIPLINES,
  EXAMPLE_KPIS,
  EXAMPLE_RECURRING,
  EXAMPLE_SCENARIOS,
  PILLARS,
  PRIORITY_CRITERIA,
  ROLES,
  TEAMS,
  OBJECTIVES,
  DEV_THEMES,
  THEME_REFS,
  THEME_GOALS,
  THEME_MERGE,
} from "../db/seed/data";
import { RESTRUCTURE_2027 } from "../db/seed/herstructurering-2027";
import { P1_ARCHIVE_IF_EMPTY, P1_D_DESIRED, P1_ITEMS, P1_NEW_OBJECTIVE } from "../db/seed/pijler1-2027";

loadEnv();

export function topicCode(pillar: number, index: number) {
  return `${pillar}.${String(index + 1).padStart(2, "0")}`;
}

async function main() {
  const client = dbClient();
  await client.connect();
  await client.query("begin");
  try {
    // Disciplines
    for (const [i, d] of DISCIPLINES.entries()) {
      await client.query(
        `insert into disciplines(code, name, sort_order) values ($1,$2,$3) on conflict (code) do nothing`,
        [d.code, d.name, i],
      );
    }
    // Rollen
    for (const r of ROLES) {
      await client.query(
        `insert into roles(code, name, description) values ($1,$2,$3) on conflict (code) do nothing`,
        [r.code, r.name, r.description],
      );
    }
    // Fictieve gebruikers (alleen ontwikkel/test)
    if ((process.env.SEED_DEV_USERS ?? "true") !== "false") {
      for (const u of DEV_USERS) {
        const { rows } = await client.query(
          `insert into users(email, display_name, discipline_id, is_fictitious)
           values ($1,$2,(select id from disciplines where code=$3),true)
           on conflict (email) do update set display_name = excluded.display_name
           returning id`,
          [u.email, u.name, u.discipline],
        );
        for (const role of u.roles) {
          await client.query(
            `insert into user_roles(user_id, role_id) select $1, id from roles where code=$2 on conflict do nothing`,
            [rows[0].id, role],
          );
        }
      }
    }
    // Pijlers, gewenste resultaten en onderwerpen
    let topicCount = 0;
    for (const p of PILLARS) {
      const { rows } = await client.query(
        `insert into pillars(number, title, short_title, objective, sort_order)
         values ($1,$2,$3,$4,$1)
         on conflict (number) do update set title = pillars.title
         returning id, (xmax = 0) as inserted`,
        [p.number, p.title, p.shortTitle, p.objective],
      );
      const pillarId = rows[0].id as string;
      if (rows[0].inserted) {
        for (const [i, r] of p.results.entries()) {
          await client.query(
            `insert into pillar_objectives(pillar_id, kind, text, sort_order) values ($1,'gewenst_resultaat',$2,$3)`,
            [pillarId, r, i],
          );
        }
      }
      for (const [i, title] of p.topics.entries()) {
        const code = topicCode(p.number, i);
        const res = await client.query(
          `insert into topics(code, pillar_id, title, status) values ($1,$2,$3,'Te valideren')
           on conflict (code) do nothing returning id`,
          [code, pillarId, title],
        );
        if (res.rows[0]) {
          await client.query(
            `insert into topic_sources(topic_id, source_type, note)
             values ($1,'Nog te valideren','Initiële inventarisatie: combinatie van medewerkersinput en managementvoorstellen; bron per onderwerp nog vast te stellen.')`,
            [res.rows[0].id],
          );
        }
        topicCount++;
      }
    }
    // Programma's Data en AI binnen pijler 4
    const p4 = (await client.query(`select id from pillars where number = 4`)).rows[0].id;
    for (const prog of [
      { code: "PGM-DATA", name: "Programma Data", from: 1, to: 10, extra: [20] },
      { code: "PGM-AI", name: "Programma AI", from: 11, to: 19, extra: [] as number[] },
    ]) {
      const { rows } = await client.query(
        `insert into programs(code, name, pillar_id, status, description)
         values ($1,$2,$3,'Concept',$4) on conflict (code) do update set code = excluded.code returning id`,
        [prog.code, prog.name, p4, `Programma binnen pijler 4 (${prog.name.replace("Programma ", "")}). Indeling voorlopig, te valideren.`],
      );
      const codes = [];
      for (let n = prog.from; n <= prog.to; n++) codes.push(topicCode(4, n - 1));
      for (const n of prog.extra) codes.push(topicCode(4, n - 1));
      await client.query(`update topics set program_id = $1 where code = any($2) and program_id is null`, [rows[0].id, codes]);
    }
    // Prioriteringsmodel v1
    const model = await client.query(
      `insert into priority_models(version, name, description, is_active)
       values (1,'Standaardmodel','Gewogen prioriteringsmodel conform opdracht (som gewichten 100%).', true)
       on conflict (version) do nothing returning id`,
    );
    if (model.rows[0]) {
      for (const [i, c] of PRIORITY_CRITERIA.entries()) {
        await client.query(
          `insert into priority_criteria(model_id, code, name, weight, description, rubric, sort_order)
           values ($1,$2,$3,$4,$5,$6,$7)`,
          [model.rows[0].id, c.code, c.name, c.weight, c.description, JSON.stringify(c.rubric), i],
        );
      }
    }
    // Instellingen
    for (const [key, s] of Object.entries(DEFAULT_SETTINGS)) {
      await client.query(
        `insert into settings(key, value, description) values ($1,$2,$3) on conflict (key) do nothing`,
        [key, JSON.stringify(s.value), s.description],
      );
    }
    // Teams en (eenmalig) een voorstel-team per onderwerp/project op basis van de hoofdpijler
    for (const [i, t] of TEAMS.entries()) {
      await client.query(
        `insert into teams(code, name, icon, description, pillar_numbers, sort_order) values ($1,$2,$3,$4,$5,$6)
         on conflict (code) do nothing`,
        [t.code, t.name, t.icon, t.description, t.pillars, i + 1],
      );
    }
    const teamsDone = await client.query(`select 1 from settings where key = 'seed.teams_toegewezen'`);
    if (!teamsDone.rows[0]) {
      for (const t of TEAMS) {
        await client.query(
          `update topics set team_id = (select id from teams where code = $1)
            where team_id is null and pillar_id in (select id from pillars where number = any($2::int[]))`, [t.code, t.pillars]);
        await client.query(
          `update projects set team_id = (select id from teams where code = $1)
            where team_id is null and primary_pillar_id in (select id from pillars where number = any($2::int[]))`, [t.code, t.pillars]);
      }
      await client.query(`insert into settings(key, value, description) values ('seed.teams_toegewezen', 'true', 'Eenmalige teamtoewijzing op basis van pijler is uitgevoerd')`);
    }
    // Strategische doelstellingen (28) en eenmalig: onderwerpen, meetbare resultaten en projecten koppelen,
    // en een eerste prioriteit (Now/Next/Later) afleiden uit de uitvoeringsstatus. Bestaande keuzes blijven staan.
    for (const [i, o] of OBJECTIVES.entries()) {
      await client.query(
        `insert into objectives(code, pillar_id, title, sort_order) values ($1, (select id from pillars where number = $2), $3, $4)
         on conflict (code) do nothing`, [o.code, o.pillar, o.title, i + 1]);
    }
    const objDone = await client.query(`select 1 from settings where key = 'seed.doelstellingen_v1'`);
    if (!objDone.rows[0]) {
      for (const o of OBJECTIVES) {
        await client.query(`update topics set objective_id = (select id from objectives where code = $1) where objective_id is null and code = any($2)`, [o.code, o.topics]);
      }
      await client.query(`update goals g set objective_id = t.objective_id from topics t where g.topic_id = t.id and g.objective_id is null`);
      await client.query(
        `update projects j set objective_id = x.objective_id from (
           select pt.project_id, (array_agg(t.objective_id order by t.code))[1] as objective_id
             from project_topics pt join topics t on t.id = pt.topic_id where t.objective_id is not null group by pt.project_id) x
          where j.id = x.project_id and j.objective_id is null`);
      await client.query(
        `update projects set priority = case status when 'In uitvoering' then 'Now' when 'Gepland' then 'Next' when 'Goedgekeurd' then 'Next'
           when 'Gepauzeerd' then 'On hold' when 'Geblokkeerd' then 'On hold' when 'Afgerond' then 'Afgerond' when 'Geannuleerd' then 'Niet uitvoeren' else 'Later' end
          where priority is null`);
      await client.query(`insert into settings(key, value, description) values ('seed.doelstellingen_v1', 'true', 'Eenmalige koppeling doelstellingen en prioriteiten is uitgevoerd')`);
    }
    // Ontwikkelthema's (teamontwikkeling) en instellingen voor het jaarplan
    for (const [i, t] of DEV_THEMES.entries()) {
      await client.query(`insert into dev_themes(code, name, description, sort_order) values ($1,$2,$3,$4) on conflict (code) do nothing`, [t.code, t.name, t.description, i + 1]);
    }
    await client.query(`insert into settings(key, value, description) values ('jaarplan.jaren', '[2027]', 'Jaren waarvoor een jaarplan is aangemaakt') on conflict (key) do nothing`);
    await client.query(`insert into settings(key, value, description) values ('teamontwikkeling.ambitie', '""', 'Overkoepelende ambitie voor team- en afdelingsontwikkeling') on conflict (key) do nothing`);
    // Eenmalig: bestaande gegevens hergebruiken in de nieuwe structuur (niets wordt verwijderd)
    const planDone = await client.query(`select 1 from settings where key = 'seed.jaarplan_v1'`);
    if (!planDone.rows[0]) {
      // 1. Teamresultaten (soort ‘Team & ontwikkeling’) worden doelstellingen onder een ontwikkelthema
      const goals = await client.query(`select id, title from goals where kind = 'Team & ontwikkeling' and objective_id is null and archived_at is null order by number`);
      for (const g of goals.rows as { id: string; title: string }[]) {
        const lower = g.title.toLowerCase();
        const theme = DEV_THEMES.find((t) => t.keywords.some((k) => lower.includes(k))) ?? DEV_THEMES[3];
        const n = await client.query(`select count(*)::int as n from objectives o join dev_themes t on t.id = o.theme_id where t.code = $1`, [theme.code]);
        const code = `${theme.code}.${String.fromCharCode(65 + n.rows[0].n)}`;
        const o = await client.query(
          `insert into objectives(code, theme_id, title, sort_order) select $1, id, $2, 100 + $3 from dev_themes where code = $4
           on conflict (code) do nothing returning id`, [code, g.title.length >= 5 ? g.title : `${g.title} (team)`, n.rows[0].n, theme.code]);
        if (o.rows[0]) await client.query(`update goals set objective_id = $2 where id = $1`, [g.id, o.rows[0].id]);
      }
      // 2. Ingevulde kwartaalambities per pijler worden kwartaalresultaten in het actieve jaar
      const yr = await client.query(`select coalesce((select (value#>>'{}')::int from settings where key = 'jaarplan.actief_jaar'), 2027) as y`);
      for (const q of [1, 2, 3, 4]) {
        await client.query(
          `insert into quarter_results(title, description, year, quarter, original_year, original_quarter, pillar_id)
           select left(ambition_q${q}, 200), ambition_q${q}, $1, ${q}, $1, ${q}, id from pillars
            where length(trim(coalesce(ambition_q${q}, ''))) >= 3`, [yr.rows[0].y]);
      }
      await client.query(`insert into settings(key, value, description) values ('seed.jaarplan_v1', 'true', 'Eenmalige omzetting naar het jaarplan met kwartaalresultaten is uitgevoerd')`);
    }
    // Bronnen per ontwikkelthema (alleen aanvullen; bestaande koppelingen blijven)
    for (const [code, refs] of Object.entries(THEME_REFS)) {
      await client.query(`update strategy_refs set theme_codes = array(select distinct unnest(theme_codes || array[$1::text])) where code = any($2)`, [code, refs]);
    }
    // Eenmalig: voorstel voor doelstellingen en meetbare resultaten per ontwikkelthema (status Concept)
    const tgDone = await client.query(`select 1 from settings where key = 'seed.teamdoelen_v1'`);
    if (!tgDone.rows[0]) {
      for (const grp of THEME_GOALS) {
        const th = await client.query(`select id from dev_themes where code = $1`, [grp.theme]);
        if (!th.rows[0]) continue;
        const themeId = th.rows[0].id as string;
        let obj = await client.query(`select id from objectives where theme_id = $1 and lower(title) = lower($2)`, [themeId, grp.objective]);
        if (!obj.rows[0]) {
          const n = await client.query(`select count(*)::int as n from objectives where theme_id = $1`, [themeId]);
          obj = await client.query(`insert into objectives(code, theme_id, title, sort_order) values ($1,$2,$3,$4) on conflict (code) do nothing returning id`,
            [`${grp.theme}.${String.fromCharCode(65 + n.rows[0].n)}`, themeId, grp.objective, 200 + n.rows[0].n]);
          if (!obj.rows[0]) continue;
        }
        for (const g of grp.goals) {
          const exists = await client.query(
            `select 1 from goals g left join objectives o on o.id = g.objective_id
              where lower(g.title) = lower($1) or ($2::text is not null and o.theme_id = $3 and g.title ilike '%' || $2 || '%')`, [g.title, g.skip ?? null, themeId]);
          if (exists.rows[0]) continue;
          await client.query(
            `insert into goals(title, kind, objective_id, measure, target, status, source_note)
             values ($1, 'Team & ontwikkeling', $2, $3, $4, 'Concept', 'Voorstel teamontwikkeling (november 2026); te bespreken en aan te scherpen.')`,
            [g.title, obj.rows[0].id, g.measure, g.target ?? null]);
        }
      }
      await client.query(`insert into settings(key, value, description) values ('seed.teamdoelen_v1', 'true', 'Voorstel meetbare resultaten teamontwikkeling is geladen')`);
    }
    // Eenmalig: eerder omgezette teamresultaten samenvoegen onder de doelstellingen per thema; lege oude
    // doelstellingen worden gearchiveerd (niet gewist) en de codes per thema opnieuw doorgenummerd.
    const mergeDone = await client.query(`select 1 from settings where key = 'seed.teamdoelen_v2'`);
    if (!mergeDone.rows[0]) {
      for (const m of THEME_MERGE) {
        await client.query(
          `with target as (select o.id from objectives o join dev_themes t on t.id = o.theme_id where t.code = $1 and lower(o.title) = lower($3) and o.archived_at is null),
                old as (select o.id from objectives o join dev_themes t on t.id = o.theme_id
                         where t.code = $1 and o.archived_at is null and o.title ilike '%' || $2 || '%' and o.id not in (select id from target))
           update goals set objective_id = (select id from target) where objective_id in (select id from old) and exists (select 1 from target)`, [m.theme, m.keyword, m.objective]);
        await client.query(
          `update quarter_results set objective_id = (select o.id from objectives o join dev_themes t on t.id = o.theme_id where t.code = $1 and lower(o.title) = lower($3) and o.archived_at is null)
            where objective_id in (select o.id from objectives o join dev_themes t on t.id = o.theme_id where t.code = $1 and o.archived_at is null and o.title ilike '%' || $2 || '%'
                                    and lower(o.title) <> lower($3))
              and exists (select 1 from objectives o join dev_themes t on t.id = o.theme_id where t.code = $1 and lower(o.title) = lower($3))`, [m.theme, m.keyword, m.objective]);
      }
      await client.query(
        `update objectives o set archived_at = now() where o.theme_id is not null and o.archived_at is null
            and not exists (select 1 from goals g where g.objective_id = o.id and g.archived_at is null)
            and not exists (select 1 from quarter_results q where q.objective_id = o.id and q.archived_at is null)`);
      // codes opnieuw: gearchiveerde naar het einde van het alfabet, actieve doorlopend vanaf A
      const themes = await client.query(`select id, code from dev_themes`);
      for (const t of themes.rows as { id: string; code: string }[]) {
        const objs = (await client.query(`select id, archived_at is not null as arch from objectives where theme_id = $1 order by archived_at nulls first, sort_order, code`, [t.id])).rows as { id: string; arch: boolean }[];
        // tussenstap met vrije letters (K, L, M, …) zodat de unieke code nooit botst
        for (const [i, o] of objs.entries()) await client.query(`update objectives set code = $2 where id = $1`, [o.id, `${t.code}.${String.fromCharCode(75 + i)}`]);
        let a = 0, z = 25;
        for (const o of objs) await client.query(`update objectives set code = $2 where id = $1`, [o.id, `${t.code}.${String.fromCharCode(65 + (o.arch ? z-- : a++))}`]);
      }
      await client.query(`insert into settings(key, value, description) values ('seed.teamdoelen_v2', 'true', 'Teamresultaten samengevoegd onder doelstellingen per thema')`);
    }
    // Eenmalig (akkoord 1-12-2026): herstructurering meetbare resultaten 2027. Eerst een back-up in schema `backup`,
    // daarna splitsen/aanscherpen/samenvoegen. Niets wordt gewist: vervangen resultaten worden gearchiveerd.
    const restructured = await client.query(`select 1 from settings where key = 'seed.herstructurering_2027'`);
    if (!restructured.rows[0]) {
      await client.query(`create schema if not exists backup`);
      for (const t of ["goals", "goal_refs", "goal_topics", "member_goals", "quarter_results", "goal_steps"]) {
        await client.query(`create table if not exists backup.${t}_20261201 as table public.${t}`);
      }
      for (const r of ["anon", "authenticated", "app_user"]) {
        const has = await client.query(`select 1 from pg_roles where rolname = $1`, [r]);
        if (has.rows[0]) await client.query(`revoke all on schema backup from ${r}`);
      }
      type G = { id: string; number: string; title: string; kind: string; pillar_id: string | null; team_id: string | null; topic_id: string | null; objective_id: string | null };
      const active = (await client.query<G>(`select id, number, title, kind, pillar_id, team_id, topic_id, objective_id from goals where archived_at is null`)).rows;
      const byTitle = new Map(active.map((g) => [g.title.trim().toLowerCase(), g]));
      const find = (t: string) => byTitle.get(t.trim().toLowerCase());
      const missing = new Set<string>();
      for (const it of RESTRUCTURE_2027) for (const t of it.sources) if (!find(t)) missing.add(t);
      if (missing.size) console.warn(`Herstructurering: ${missing.size} bron(nen) niet gevonden op titel, die groep(en) worden overgeslagen:\n  ${[...missing].join("\n  ")}`);
      const pillarId = async (part: string) => part.startsWith("P") ? (await client.query(`select id from pillars where number = $1`, [Number(part.slice(1))])).rows[0]?.id ?? null : null;
      const objectiveId = async (code: string) => (await client.query(`select id from objectives where code = $1 and archived_at is null`, [code])).rows[0]?.id ?? null;
      const copyLinks = async (from: string, to: string) => {
        await client.query(`insert into goal_refs(goal_id, ref_id) select $2, ref_id from goal_refs where goal_id = $1 on conflict do nothing`, [from, to]);
        await client.query(`insert into goal_topics(goal_id, topic_id) select $2, topic_id from goal_topics where goal_id = $1 on conflict do nothing`, [from, to]);
        await client.query(`insert into member_goals(member_id, goal_id, can, wants, note) select member_id, $2, can, wants, note from member_goals where goal_id = $1 on conflict do nothing`, [from, to]);
      };
      const created = new Map<string, string>(); // nieuwe titel → id
      let kept = 0, added = 0, archived = 0;
      for (const it of RESTRUCTURE_2027) {
        if (it.action === "archive") continue;
        const srcs = it.sources.map(find);
        if (srcs.some((g) => !g)) continue;
        const src = srcs[0] as G | undefined;
        const obj = (await objectiveId(it.objective)) ?? src?.objective_id ?? null;
        const pil = await pillarId(it.part); // teambreed: geen pijler
        if (it.action === "keep" && src) {
          await client.query(
            `update goals set title = $2, measure = $3, target = null, objective_id = $4, pillar_id = $5, status = 'Concept', updated_at = now(),
                    source_note = concat_ws(E'\n', nullif(source_note, ''), $6::text) where id = $1`,
            [src.id, it.title, it.measure, obj, pil, `Herstructurering 2027: aangescherpt (was ‘${src.title}’). ${it.note}`]);
          created.set(it.title, src.id); kept++;
        } else {
          const from = srcs.length ? `afgesplitst van ${srcs.map((g) => `${g!.number} ‘${g!.title}’`).join(" en ")}` : "nieuw resultaat";
          const kind = it.part === "Team" ? "Team & ontwikkeling" : "Strategisch";
          const r = await client.query(
            `insert into goals(title, kind, pillar_id, objective_id, team_id, topic_id, measure, status, source_note)
             values ($1, $2, $3, $4, $5, $6, $7, 'Concept', $8) returning id`,
            [it.title, kind, pil, obj, src?.team_id ?? null, src?.topic_id ?? null, it.measure, `Herstructurering 2027: ${from}. ${it.note}`]);
          for (const g of srcs) await copyLinks(g!.id, r.rows[0].id);
          created.set(it.title, r.rows[0].id); added++;
        }
      }
      for (const it of RESTRUCTURE_2027) {
        if (it.action !== "archive") continue;
        const g = find(it.sources[0]); const into = created.get(it.into);
        if (!g || !into) continue;
        await copyLinks(g.id, into);
        await client.query(`update quarter_results set goal_id = $2 where goal_id = $1`, [g.id, into]);
        await client.query(`update goal_steps set goal_id = $2 where goal_id = $1`, [g.id, into]);
        await client.query(`update goals set source_note = concat_ws(E'\n', nullif(source_note, ''), $2::text), updated_at = now() where id = $1`, [into, `Samengevoegd met ${g.number} ‘${g.title}’.`]);
        await client.query(`update goals set archived_at = now(), updated_at = now(), source_note = concat_ws(E'\n', nullif(source_note, ''), $2::text) where id = $1`,
          [g.id, `Herstructurering 2027: samengevoegd in ‘${it.into}’.`]);
        archived++;
      }
      console.log(`Herstructurering 2027: ${kept} aangescherpt, ${added} nieuw, ${archived} samengevoegd en gearchiveerd.`);
      await client.query(`insert into settings(key, value, description) values ('seed.herstructurering_2027', 'true', 'Meetbare resultaten 2027 geherstructureerd (back-up in schema backup)')`);
    }
    // Eenmalig (akkoord 2-12-2026): pijler 1 uitgewerkt in 1.A (koers), 1.D (formatie) en nieuwe 1.E (werkafspraken).
    // Back-up vooraf; bestaande resultaten worden geactualiseerd/verplaatst (ID, eigenaren, planning en koppelingen blijven).
    const p1Done = await client.query(`select 1 from settings where key = 'seed.pijler1_2027'`);
    if (!p1Done.rows[0]) {
      await client.query(`create schema if not exists backup`);
      for (const t of ["goals", "objectives", "quarter_results"]) await client.query(`create table if not exists backup.${t}_20261202 as table public.${t}`);
      const p1 = (await client.query(`select id from pillars where number = 1`)).rows[0].id as string;
      const objId = async (code: string) => (await client.query(`select id from objectives where code = $1 and archived_at is null`, [code])).rows[0]?.id as string | undefined;
      if (!(await objId(P1_NEW_OBJECTIVE.code))) {
        const taken = await client.query(`select 1 from objectives where code = $1`, [P1_NEW_OBJECTIVE.code]);
        if (!taken.rows[0]) await client.query(
          `insert into objectives(code, pillar_id, title, desired_result, sort_order) values ($1, $2, $3, $4, 50)`,
          [P1_NEW_OBJECTIVE.code, p1, P1_NEW_OBJECTIVE.title, P1_NEW_OBJECTIVE.desired_result]);
      }
      await client.query(`update objectives set desired_result = $1 where code = '1.D' and pillar_id = $2 and coalesce(desired_result, '') = ''`, [P1_D_DESIRED, p1]);
      let moved = 0, added = 0, planned = 0; const skipped: string[] = [];
      for (const it of P1_ITEMS) {
        const obj = await objId(it.objective);
        if (!obj) { skipped.push(`${it.title} (doelstelling ${it.objective} niet gevonden)`); continue; }
        let goalId: string;
        if (it.from) {
          const g = (await client.query(`select id, title from goals where archived_at is null and lower(trim(title)) = lower(trim($1)) limit 1`, [it.from])).rows[0];
          if (!g) { skipped.push(`${it.title} (bestaand resultaat ‘${it.from}’ niet gevonden op titel)`); continue; }
          goalId = g.id;
          await client.query(
            `update goals set title = $2, measure = $3, target = null, kind = 'Strategisch', pillar_id = $4, objective_id = $5, status = 'Concept', updated_at = now(),
                    source_note = concat_ws(E'\n', nullif(source_note, ''), $6::text) where id = $1`,
            [goalId, it.title, it.measure, p1, obj, it.from === it.title ? `Pijler 1 (dec. 2026): verplaatst naar ${it.objective}.` : `Pijler 1 (dec. 2026): geactualiseerd en verplaatst naar ${it.objective} (was ‘${it.from}’).`]);
          // al ingeplande kwartaalresultaten verhuizen mee naar het nieuwe onderdeel
          await client.query(`update quarter_results set pillar_id = $2, theme_id = null, objective_id = $3, updated_at = now() where goal_id = $1`, [goalId, p1, obj]);
          moved++;
        } else {
          const dup = (await client.query(`select id from goals where archived_at is null and lower(trim(title)) = lower(trim($1)) limit 1`, [it.title])).rows[0];
          if (dup) { goalId = dup.id; skipped.push(`${it.title} (bestond al, niet dubbel aangemaakt)`); }
          else {
            goalId = (await client.query(
              `insert into goals(title, kind, pillar_id, objective_id, measure, status, source_note) values ($1, 'Strategisch', $2, $3, $4, 'Concept', 'Pijler 1 (dec. 2026): nieuw resultaat.') returning id`,
              [it.title, p1, obj, it.measure])).rows[0].id;
            added++;
          }
        }
        const has = await client.query(`select 1 from quarter_results where goal_id = $1 and archived_at is null`, [goalId]);
        if (!has.rows[0]) {
          await client.query(
            `insert into quarter_results(title, goal_id, pillar_id, objective_id, owner_name, success_criteria, year, quarter, original_year, original_quarter, status_updated_at)
             select left(g.title, 200), g.id, $2, $3, g.owner_names[1], g.measure, 2027, $4, 2027, $4, now() from goals g where g.id = $1`,
            [goalId, p1, obj, it.quarter]);
          planned++;
        }
      }
      for (const code of P1_ARCHIVE_IF_EMPTY) {
        const o = (await client.query(`select o.id, o.theme_id from objectives o where o.code = $1 and o.archived_at is null`, [code])).rows[0];
        if (!o) continue;
        const busy = await client.query(`select 1 from goals where objective_id = $1 and archived_at is null union all select 1 from quarter_results where objective_id = $1 and archived_at is null limit 1`, [o.id]);
        if (busy.rows[0]) { skipped.push(`${code} niet gearchiveerd: er hangen nog resultaten onder`); continue; }
        const prefix = code.split(".")[0];
        let letter = 90; while ((await client.query(`select 1 from objectives where code = $1`, [`${prefix}.${String.fromCharCode(letter)}`])).rows[0]) letter--;
        await client.query(`update objectives set archived_at = now(), code = $2 where id = $1`, [o.id, `${prefix}.${String.fromCharCode(letter)}`]);
      }
      if (skipped.length) console.warn(`Pijler 1: overgeslagen of al aanwezig:\n  ${skipped.join("\n  ")}`);
      console.log(`Pijler 1: ${moved} geactualiseerd/verplaatst, ${added} nieuw, ${planned} ingepland in 2027.`);
      await client.query(`insert into settings(key, value, description) values ('seed.pijler1_2027', 'true', 'Pijler 1 uitgewerkt (back-up in schema backup, *_20261202)')`);
    }
    // Capaciteitsperiodes 2027–2030
    for (let y = 2027; y <= 2030; y++) {
      for (let q = 1; q <= 4; q++) {
        await client.query(
          `insert into capacity_periods(year, quarter, label) values ($1,$2,$3) on conflict do nothing`,
          [y, q, `Q${q} ${y}`],
        );
      }
    }
    // KPI-definities zonder waarden of nulmetingen
    for (const k of EXAMPLE_KPIS) {
      await client.query(
        `insert into kpis(name, unit, direction, pillar_id, description)
         select $1,$2,$3,(select id from pillars where number=$4),'Voorbeeld-KPI; definitie, meetmethode en nulmeting nog vast te stellen.'
         where not exists (select 1 from kpis where name = $1)`,
        [k.name, k.unit, k.direction, k.pillar],
      );
    }
    // Reguliere werkzaamheden zonder urenschatting
    for (const r of EXAMPLE_RECURRING) {
      await client.query(
        `insert into recurring_activities(name, pillar_id, discipline_id, is_legal_obligation, description)
         select $1,(select id from pillars where number=$2),(select id from disciplines where code=$3),$4,
                'Voorbeeld; frequentie en uren nog te inventariseren.'
         where not exists (select 1 from recurring_activities where name = $1)`,
        [r.name, r.pillar, r.discipline, r.legal ?? false],
      );
    }
    // Formatiescenario's (leeg)
    for (const s of EXAMPLE_SCENARIOS) {
      await client.query(
        `insert into staffing_scenarios(name, description, is_baseline) values ($1,$2,$3) on conflict (name) do nothing`,
        [s.name, s.description, s.baseline ?? false],
      );
    }
    // Jaarplan 2027 (concept)
    await client.query(
      `insert into annual_plans(year, title, theme, status, sections)
       values (2027,'Jaarplan Digitale Informatie 2027',$1,'Concept','{}'::jsonb) on conflict (year) do nothing`,
      [DEFAULT_SETTINGS["organisatie.thema"].value],
    );
    await client.query("commit");
    console.log(`Seed gereed: ${PILLARS.length} pijlers, ${topicCount} onderwerpen.`);
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    await client.end();
  }
}

if (process.argv[1]?.endsWith("seed.ts")) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
