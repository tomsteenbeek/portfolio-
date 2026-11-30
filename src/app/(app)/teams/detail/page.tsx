"use client";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { goalLookups, teamDetail } from "@/server/queries/goals";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { GoalForm } from "@/components/goals/goal-form";
import { TeamForm } from "@/components/team/team-form";
import { LevelBar, Measurable, PillarChip, goalStatusColor } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";
import { fmtDate } from "@/lib/format";

export default function TeamDetailPage() {
  return <AsyncPage render={async (sp) => {
    const code = sp.get("team");
    if (!code) notFound();
    const d = await db(async (x) => {
      const [t, lk, gl] = await Promise.all([teamDetail(x, code!), lookups(x), goalLookups(x)]);
      return { t, lk, gl };
    });
    if (!d.t) notFound();
    const { team, members, topics, projects, goals } = d.t!;
    const open = projects.filter((p) => !["Afgerond", "Geannuleerd"].includes(p.status));
    const strategic = goals.filter((g) => g.kind === "Strategisch");
    const dev = goals.filter((g) => g.kind !== "Strategisch");
    const goalItem = (g: (typeof goals)[number]) => (
      <li key={g.id} className="flex items-start gap-2 px-5 py-2.5">
        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: goalStatusColor(g.status) }} aria-hidden />
        <div className="min-w-0 flex-1">
          <Link href={`/doelen/detail?id=${g.id}`} className="font-medium hover:text-primary hover:underline">{g.title}</Link>
          <div className="text-[12px] text-muted">{g.measure ? `${g.measure}${g.target ? ` → ${g.target}` : ""}` : "Indicator nog in te vullen"} · {g.due ?? "geen termijn"}</div>
        </div>
        <PillarChip n={g.pillar_number} />
        <Measurable measure={g.measure} target={g.target} />
      </li>
    );
    return (
      <>
        <PageHeader title={team.name} description={team.description ?? undefined} crumbs={[{ label: "Teams" }, { label: team.name }]}
          meta={<span className="inline-flex items-center gap-1.5 text-[13px] text-muted">Werkt vooral aan pijler {team.pillar_numbers.map((n) => <PillarChip key={n} n={n} />)}</span>}
          actions={<Dialog trigger="Team bewerken" title={`${team.name} bewerken`} wide><TeamForm t={team} pillars={d.lk.pillars} /></Dialog>} />

        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["Medewerkers", members.length, "/team"], ["Onderwerpen", topics.length, `/onderwerpen?team=${team.code}`], ["Open projecten", open.length, "/projecten"], ["Doelstellingen", goals.length, `/doelen?team=${team.code}`]].map(([l, n, h]) => (
            <Link key={l as string} href={h as string} className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card hover:border-line-strong">
              <div className="text-[12px] font-medium uppercase tracking-wide text-muted">{l}</div><div className="num text-[24px] font-semibold">{n}</div>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title={`Doelstellingen (${strategic.length})`} description="Strategische resultaten waar dit team aan werkt"
              actions={<Dialog trigger={<><Plus className="h-4 w-4" aria-hidden />Doel</>} triggerSize="sm" title="Doelstelling toevoegen" wide><GoalForm lookups={d.lk} gl={d.gl} defaults={{ team_id: team.id }} /></Dialog>} />
            {strategic.length ? <ul className="divide-y divide-line text-sm">{strategic.map(goalItem)}</ul> : <p className="px-5 pb-4 text-sm text-muted">Nog geen doelstellingen voor dit team.</p>}
          </Card>
          <Card>
            <CardHeader title={`Team & ontwikkeling (${dev.length})`} description="POP-gesprekken, persoonlijke ontwikkeling, zichtbaarheid, teamuitje"
              actions={<Dialog trigger={<><Plus className="h-4 w-4" aria-hidden />Teamresultaat</>} triggerSize="sm" title="Teamresultaat toevoegen" wide><GoalForm lookups={d.lk} gl={d.gl} defaults={{ team_id: team.id, kind: "Team & ontwikkeling" }} /></Dialog>} />
            {dev.length ? <ul className="divide-y divide-line text-sm">{dev.map(goalItem)}</ul> : <p className="px-5 pb-4 text-sm text-muted">Nog geen teamresultaten. Teambrede resultaten staan bij <Link href="/doelen?soort=Team%20%26%20ontwikkeling" className="text-primary hover:underline">Doelstellingen</Link>.</p>}
          </Card>
        </div>

        <Card className="mt-4">
          <CardHeader title={`Medewerkers (${members.length})`} />
          {members.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog niemand aan dit team gekoppeld. Kies het team bij de medewerker (Mensen → Medewerkers).</p> : (
            <ul className="grid gap-2 px-5 pb-5 sm:grid-cols-2 xl:grid-cols-3">
              {members.map((m) => (
                <li key={m.id}><Link href={`/team/detail?id=${m.id}`} className="flex items-center gap-3 rounded-lg border border-line p-3 hover:border-line-strong">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white" style={{ background: "var(--nav-people)" }} aria-hidden>
                    {m.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{m.name}</span>
                    <span className="block truncate text-[12px] text-muted">{m.function_title ?? m.kind}</span>
                    <span className="num block text-[12px] text-muted">{m.topics} onderwerpen · {m.projects} projecten · kan {m.can} · wil {m.wants}</span></span>
                </Link></li>
              ))}
            </ul>
          )}
        </Card>

        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader title={`Onderwerpen (${topics.length})`} actions={<LinkButton size="sm" href={`/onderwerpen?team=${team.code}`}>Alle tonen</LinkButton>} />
            <div className="max-h-[28rem] overflow-y-auto">
              <table className="w-full text-[13px]"><caption className="sr-only">Onderwerpen van {team.name}</caption>
                <thead className="sticky top-0 bg-surface-muted text-left text-[12px] text-muted"><tr><th className="px-4 py-2 font-medium">Onderwerp</th><th className="px-3 py-2 font-medium">Eigenaar</th><th className="px-3 py-2 font-medium">Niveau</th><th className="px-3 py-2 font-medium">Planning</th></tr></thead>
                <tbody>{topics.map((t) => (
                  <tr key={t.id} className="border-t border-line">
                    <td className="px-4 py-1.5"><span className="mr-1.5 inline-block align-middle"><PillarChip n={t.pillar_number} link={false} /></span><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:text-primary hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></td>
                    <td className="px-3 py-1.5"><OwnerLabel name={t.owner_name} empty="–" /></td>
                    <td className="px-3 py-1.5"><LevelBar now={t.level_now} target={t.level_target} compact /></td>
                    <td className="num px-3 py-1.5 text-muted">{t.planned_quarter ?? "–"}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          </Card>
          <Card>
            <CardHeader title={`Projecten & initiatieven (${open.length} open)`} />
            <ul className="max-h-[28rem] divide-y divide-line overflow-y-auto text-sm">
              {projects.map((p) => (
                <li key={p.id} className="flex items-center gap-2 px-5 py-2">
                  <PillarChip n={p.pillar_number} />
                  <span className="min-w-0 flex-1"><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:text-primary hover:underline">{p.name}</Link>
                    <span className="block text-[12px] text-muted"><OwnerLabel name={p.lead_name} empty="Geen trekker" />{p.end_date ? ` · t/m ${fmtDate(p.end_date)}` : ""}</span></span>
                  {p.planner_url && <a href={p.planner_url} target="_blank" rel="noopener noreferrer" className="text-primary" aria-label={`${p.name} openen in Planner`}><ExternalLink className="h-4 w-4" /></a>}
                  <StatusBadge status={p.status} />
                </li>))}
              {projects.length === 0 && <li className="px-5 py-4 text-muted">Geen projecten gekoppeld.</li>}
            </ul>
          </Card>
        </div>
        <Card className="mt-4"><CardBody className="text-[13px] text-muted">
          Onderwerpen en projecten koppel je aan een team via het formulier van het onderwerp/project of met een bulkactie in <Link href="/onderwerpen" className="text-primary hover:underline">Onderwerpen</Link>.
        </CardBody></Card>
      </>
    );
  }} />;
}
