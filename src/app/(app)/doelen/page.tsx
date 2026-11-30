"use client";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { goalLookups, listGoals } from "@/server/queries/goals";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { GoalForm } from "@/components/goals/goal-form";
import { GoalList } from "@/components/goals/goal-list";
import { goalStatusColor } from "@/components/strategy/chips";
import { GOAL_STATUSES, REF_SOURCES } from "@/lib/domain";

export default function GoalsPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const [rows, lk, gl] = await Promise.all([listGoals(x), lookups(x), goalLookups(x)]);
      return { rows, lk, gl };
    });
    const n = d.rows.length;
    const measurable = d.rows.filter((g) => g.measure?.trim() && g.target?.trim()).length;
    const byStatus = GOAL_STATUSES.map((s) => ({ s, n: d.rows.filter((g) => g.status === s).length })).filter((x) => x.n);
    const bySource = REF_SOURCES.map((s) => ({ s, n: d.rows.filter((g) => g.refs.some((r) => r.source === s)).length }));
    const team = d.rows.filter((g) => g.kind === "Team & ontwikkeling").length;
    return (
      <>
        <PageHeader title="Doelstellingen 2027" crumbs={[{ label: "Doelen & sturing" }, { label: "Doelstellingen" }]}
          description="Meetbare resultaten per pijler en team, herleidbaar naar het A3-jaarplan, het M&I-rapport en de input van medewerkers."
          actions={<Dialog trigger="Doelstelling toevoegen" triggerVariant="primary" title="Doelstelling toevoegen" wide>
            <GoalForm lookups={d.lk} gl={d.gl} defaults={{ kind: sp.get("soort") ?? undefined }} /></Dialog>} />
        <div className="mb-4 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card">
            <div className="flex items-baseline justify-between"><span className="text-[12px] font-medium uppercase tracking-wide text-muted">Status</span><span className="num text-[13px] text-muted">{n} doelstellingen</span></div>
            <div className="mt-2 flex h-4 w-full gap-[2px] overflow-hidden rounded" role="img" aria-label={byStatus.map((x) => `${x.s} ${x.n}`).join(", ")}>
              {byStatus.map((x) => <span key={x.s} title={`${x.s}: ${x.n}`} style={{ width: `${(x.n / Math.max(1, n)) * 100}%`, background: goalStatusColor(x.s) }} />)}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
              {byStatus.map((x) => <li key={x.s} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: goalStatusColor(x.s) }} aria-hidden />{x.s} <strong className="num text-ink">{x.n}</strong></li>)}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card">
            <div className="text-[12px] font-medium uppercase tracking-wide text-muted">Meetbaar</div>
            <div className="num text-[24px] font-semibold">{n ? Math.round((measurable / n) * 100) : 0}%</div>
            <div className="text-[12px] text-muted">{measurable} van {n} met indicator én streefwaarde · {team} team &amp; ontwikkeling</div>
          </div>
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card">
            <div className="text-[12px] font-medium uppercase tracking-wide text-muted">Herleidbaar naar</div>
            <ul className="mt-1 space-y-0.5 text-[13px]">{bySource.map((x) => <li key={x.s} className="flex justify-between"><span>{x.s}</span><strong className="num">{x.n}</strong></li>)}</ul>
          </div>
        </div>
        <GoalList rows={d.rows} teams={d.gl.teams} pillars={d.lk.pillars.map((p) => ({ number: p.number, title: p.title, short_title: p.short_title }))}
          initial={{ kind: sp.get("soort") ?? undefined, team: sp.get("team") ?? undefined, source: sp.get("bron") ?? undefined, pillar: sp.get("pijler") ?? undefined }} />
      </>
    );
  }} />;
}
