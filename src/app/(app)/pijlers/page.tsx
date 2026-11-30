"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarSummaries } from "@/server/queries/overview";
import { listTeams } from "@/server/queries/goals";
import { PageHeader } from "@/components/ui/page-header";
import { LevelBar, LevelLegend, TeamChip } from "@/components/strategy/chips";
import { OwnershipBar, ownershipOf } from "@/components/dashboard/ownership";

/** Niveau 1: de zeven pijlers, met ambitieniveau, doelstellingen, onderwerpen en projecten per pijler. */
export default function PillarsPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ pillars: await pillarSummaries(x), teams: await listTeams(x) }));
    return (
      <>
        <PageHeader title="Strategische pijlers" crumbs={[{ label: "Strategie" }, { label: "Pijlers" }]}
          description="Lees van boven naar beneden: pijler → onderwerpen → projecten. Per pijler zie je waar we staan, waar we naartoe willen en wat er loopt." />
        <div className="mb-4 rounded-lg border border-line bg-surface px-4 py-3 shadow-card"><LevelLegend /></div>
        <ol className="space-y-3">
          {d.pillars.map((p) => {
            const teams = d.teams.filter((t) => t.pillar_numbers.includes(p.number));
            return (
              <li key={p.id} className="overflow-hidden rounded-lg border border-line bg-surface shadow-card" style={{ boxShadow: `inset 6px 0 0 var(--pillar-${p.number})` }}>
                <div className="grid gap-4 p-4 pl-6 lg:grid-cols-[1.4fr_1fr_1.3fr]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="num flex h-8 w-8 items-center justify-center rounded-md text-[15px] font-bold text-white" style={{ background: `var(--pillar-${p.number})` }} aria-hidden>{p.number}</span>
                      <Link href={`/pijlers/detail?nr=${p.number}`} className="text-[17px] font-semibold hover:text-primary hover:underline">{p.title}</Link>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[13px] text-muted">{p.objective}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">{teams.map((t) => <TeamChip key={t.id} name={t.name} code={t.code} icon={t.icon} />)}</div>
                  </div>
                  <div>
                    <div className="mb-1 text-[12px] font-medium text-muted">Ambitieniveau</div>
                    <LevelBar now={p.level_now} target={p.level_target} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <Link href={`/doelen?pijler=${p.number}`} className="rounded-md border border-line p-2 hover:border-line-strong">
                      <div className="text-[11px] text-muted">Doelstellingen</div><div className="num text-xl font-semibold">{p.goals}</div>
                      <div className="text-[11px] text-muted">{p.goals_measurable} meetbaar</div></Link>
                    <Link href={`/onderwerpen?pillar=${p.number}`} className="rounded-md border border-line p-2 hover:border-line-strong">
                      <div className="text-[11px] text-muted">Onderwerpen</div><div className="num text-xl font-semibold">{p.topics}</div>
                      <div className="mt-1"><OwnershipBar c={ownershipOf(p)} label={`Eigenaarschap pijler ${p.number}`} height="h-1.5" /></div></Link>
                    <Link href={`/projecten?pijler=${p.number}`} className="rounded-md border border-line p-2 hover:border-line-strong">
                      <div className="text-[11px] text-muted">Projecten</div><div className="num text-xl font-semibold">{p.projects_total}</div>
                      <div className="text-[11px] text-muted">{p.projects_running} lopend</div></Link>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-1 border-t border-line px-4 py-1.5 text-[12px]">
                  <Link href={`/pijlers/detail?nr=${p.number}`} className="inline-flex items-center gap-1 text-primary hover:underline">Naar pijler {p.number} <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>
                </div>
              </li>
            );
          })}
        </ol>
      </>
    );
  }} />;
}
