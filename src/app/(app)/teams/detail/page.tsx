"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { teamDetail } from "@/server/queries/goals";
import { listObjectives, listPortfolio } from "@/server/queries/portfolio";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { TeamForm } from "@/components/team/team-form";
import { Health, NextMilestone, Priority } from "@/components/portfolio/status";
import { OwnerLabel } from "@/components/team/owner-select";
import { fmtDate } from "@/lib/format";

/** Teampagina: doel, expertise, doelstellingen, actieve en eerstvolgende projecten, resultaten en capaciteit. */
export default function TeamDetailPage() {
  return <AsyncPage render={async (sp) => {
    const code = sp.get("team");
    if (!code) notFound();
    const d = await db(async (x) => {
      const t = await teamDetail(x, code!);
      if (!t) return null;
      const [portfolio, objectives, lk, extra, cap, achieved] = await Promise.all([
        listPortfolio(x), listObjectives(x), lookups(x),
        x.one<{ expertise: string | null; wip_limit: number | null }>(`select expertise, wip_limit from teams where id = $1`, [t.team.id]),
        x.query<{ work_type: string; available: number | null; required: number | null }>(
          `select work_type, sum(available_fte) as available, sum(required_fte) as required from capacity_estimates
            where team_id = $1 and year = 2027 group by work_type`, [t.team.id]),
        x.query<{ id: string; title: string; achieved_on: string; project_id: string; project_name: string }>(
          `select m.id, m.title, coalesce(m.achieved_on, m.due_date) as achieved_on, j.id as project_id, j.name as project_name
             from milestones m join projects j on j.id = m.project_id
            where m.status = 'Behaald' and (j.team_id = $1 or exists (select 1 from project_teams pt where pt.project_id = j.id and pt.team_id = $1))
            order by achieved_on desc limit 6`, [t.team.id]),
      ]);
      return { ...t, portfolio, objectives, lk, extra, cap, achieved };
    });
    if (!d) notFound();
    const { team } = d;
    const own = d.portfolio.filter((p) => p.team_id === team.id);
    const contrib = d.portfolio.filter((p) => p.contributing_teams.some((c) => c.id === team.id));
    const now = own.filter((p) => p.priority === "Now"), next = own.filter((p) => p.priority === "Next");
    const objIds = new Set([...own, ...contrib].filter((p) => ["Now", "Next"].includes(p.priority ?? "")).map((p) => p.objective_id).filter(Boolean));
    const objectives = d.objectives.filter((o) => objIds.has(o.id));
    const done = own.filter((p) => p.priority === "Afgerond").slice(0, 5);
    const vast = d.members.filter((m) => m.kind === "Vast").length, inhuur = d.members.length - vast;
    const wip = d.extra?.wip_limit ?? null;
    const table = (rows: typeof own, label: string) => rows.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Geen.</p> : (
      <table className="w-full text-[13px]"><caption className="sr-only">{label}</caption>
        <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr><th className="px-5 py-2 font-medium">Project</th><th className="px-3 py-2 font-medium">Projecteigenaar</th><th className="px-3 py-2 font-medium">Gezondheid</th><th className="px-3 py-2 font-medium">Eerstvolgende mijlpaal</th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.id} className="border-t border-line"><td className="px-5 py-2"><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:underline">{p.name}</Link>
            {p.team_id !== team.id && <span className="block text-[12px] text-muted">Bijdragend; verantwoordelijk: {p.team_name ?? "onbekend"}</span>}</td>
            <td className="px-3 py-2"><OwnerLabel name={p.lead_name} empty="–" /></td><td className="px-3 py-2"><Health value={p.health} short /></td><td className="px-3 py-2"><NextMilestone m={p.next_milestone} /></td></tr>))}</tbody>
      </table>
    );
    return (
      <>
        <PageHeader eyebrow="Team" title={team.name} description={team.description ?? undefined}
          crumbs={[{ label: "Teams", href: "/teams" }, { label: team.name }]}
          actions={<Dialog trigger="Bewerken" triggerVariant="ghost" title={`${team.name} bewerken`} wide><TeamForm t={{ ...team, ...d.extra }} pillars={d.lk.pillars} /></Dialog>} />
        <div className="mb-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-line bg-surface p-4 sm:col-span-2"><div className="text-[12px] font-medium text-muted">Expertise</div><div className="mt-1 text-sm">{d.extra?.expertise ?? <span className="text-subtle">Nog te beschrijven</span>}</div></div>
          <div className="rounded-lg border border-line bg-surface p-4"><div className="text-[12px] font-medium text-muted">Actieve projecten</div>
            <div className="num text-[24px] font-semibold">{now.length}{wip != null && <span className="text-[14px] font-normal text-muted"> / max {wip}</span>}</div>
            {wip != null && now.length > wip && <div className="text-[12px] font-medium text-bad">Meer dan het afgesproken maximum</div>}</div>
          <div className="rounded-lg border border-line bg-surface p-4"><div className="text-[12px] font-medium text-muted">Capaciteit 2027</div>
            <div className="mt-1 text-[13px]">{d.members.length} teamleden ({vast} vast, {inhuur} inhuur)</div>
            <div className="text-[12px] text-muted">{d.cap.length ? d.cap.map((c) => `${c.work_type}: ${c.available ?? "?"} fte`).join(" · ") : "Geraamde fte nog niet ingevuld"}</div>
            <Link href="/capaciteit" className="text-[12px] text-primary hover:underline">Naar capaciteit</Link></div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="lg:col-span-2"><CardHeader title={`Actieve projecten (${now.length})`} description="Verantwoordelijk team; projecten waaraan het team bijdraagt staan eronder" />
            {table([...now, ...contrib.filter((p) => p.priority === "Now")], "Actieve projecten")}</Card>
          <Card><CardHeader title={`Eerstvolgende projecten (${next.length})`} />{table(next, "Eerstvolgende projecten")}</Card>
          <Card><CardHeader title="Gekoppelde strategische doelstellingen" />
            <ul className="divide-y divide-line px-5 pb-3 text-sm">{objectives.map((o) => (
              <li key={o.id} className="flex items-start justify-between gap-3 py-2"><Link href={`/doelstellingen/detail?id=${o.id}`} className="hover:underline"><span className="num text-muted">{o.code}</span> {o.title}</Link><Health value={o.health} short /></li>))}
              {objectives.length === 0 && <li className="py-3 text-muted">Nog geen actieve projecten gekoppeld aan doelstellingen.</li>}</ul></Card>
          <Card className="lg:col-span-2"><CardHeader title="Belangrijkste resultaten" />
            <ul className="divide-y divide-line px-5 pb-3 text-sm">
              {d.achieved.map((a) => <li key={a.id} className="flex justify-between gap-3 py-2"><span>{a.title} <Link href={`/projecten/detail?id=${a.project_id}`} className="text-[12px] text-muted hover:underline">· {a.project_name}</Link></span><span className="text-[12px] text-muted">{fmtDate(a.achieved_on)}</span></li>)}
              {done.map((p) => <li key={p.id} className="flex justify-between gap-3 py-2"><Link href={`/projecten/detail?id=${p.id}`} className="hover:underline">{p.name}</Link><Priority value="Afgerond" /></li>)}
              {d.achieved.length + done.length === 0 && <li className="py-3 text-muted">Nog geen behaalde mijlpalen of afgeronde projecten vastgelegd.</li>}
            </ul></Card>
        </div>
        <details className="mt-4 rounded-lg border border-line bg-surface shadow-card"><summary className="cursor-pointer px-5 py-3 font-medium">Teamresultaten en samenstelling</summary>
          <CardBody>
            <h3 className="mb-1 text-[13px] font-semibold">Team &amp; ontwikkeling</h3>
            <ul className="mb-3 space-y-1 text-[13px]">{d.goals.filter((g) => g.kind !== "Strategisch").map((g) => <li key={g.id} className="flex justify-between gap-2"><Link href={`/doelen/detail?id=${g.id}`} className="hover:underline">{g.title}</Link><StatusBadge status={g.status} /></li>)}
              {d.goals.filter((g) => g.kind !== "Strategisch").length === 0 && <li className="text-muted">Geen teamspecifieke resultaten; teambrede resultaten staan bij Strategie → Meetbare resultaten.</li>}</ul>
            <h3 className="mb-1 text-[13px] font-semibold">Teamleden</h3>
            <p className="text-[13px] text-muted">{d.members.map((m) => m.name).join(", ") || "Nog niemand gekoppeld (Beheer → Medewerkers)."}</p>
          </CardBody>
        </details>
      </>
    );
  }} />;
}
