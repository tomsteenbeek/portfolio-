"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { teamSummaries } from "@/server/queries/goals";
import { PageHeader } from "@/components/ui/page-header";
import { NavChip } from "@/components/layout/sidebar";
import { PillarChip } from "@/components/strategy/chips";

export default function TeamsPage() {
  return <AsyncPage render={async () => {
    const teams = await db((x) => teamSummaries(x));
    return (
      <>
        <PageHeader title="Teams" crumbs={[{ label: "Teams" }]} description="De teams binnen Digitale Informatie, met hun onderwerpen, projecten en doelstellingen." />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {teams.map((t) => (
            <li key={t.id}><Link href={`/teams/detail?team=${t.code}`} className="flex h-full flex-col rounded-lg border border-line bg-surface p-5 shadow-card hover:border-line-strong">
              <div className="flex items-center gap-3"><NavChip icon={t.icon} color="var(--nav-teams)" size="lg" active /><div><div className="text-[17px] font-semibold">{t.name}</div>
                <div className="flex gap-1">{t.pillar_numbers.map((n) => <PillarChip key={n} n={n} link={false} />)}</div></div></div>
              {t.description && <p className="mt-2 text-[13px] text-muted">{t.description}</p>}
              <dl className="mt-auto grid grid-cols-4 gap-2 border-t border-line pt-3 text-center">
                {[["Mensen", t.members], ["Onderwerpen", t.topics], ["Projecten", t.projects_open], ["Doelen", t.goals]].map(([l, n]) => (
                  <div key={l as string}><dt className="text-[11px] text-muted">{l}</dt><dd className="num text-lg font-semibold">{n}</dd></div>))}
              </dl>
            </Link></li>
          ))}
        </ul>
      </>
    );
  }} />;
}
