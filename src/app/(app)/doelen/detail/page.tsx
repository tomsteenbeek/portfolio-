"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { getGoal, goalLookups } from "@/server/queries/goals";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { GoalForm } from "@/components/goals/goal-form";
import { ContributionEditor } from "@/components/goals/contributions";
import { GoalStatusButtons } from "@/components/goals/goal-status";
import { Measurable, PillarChip, RefChip, TeamChip } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";

export default function GoalPage() {
  return <AsyncPage render={async (sp) => {
    const id = sp.get("id");
    if (!id) notFound();
    const d = await db(async (x) => {
      const [goal, lk, gl] = await Promise.all([getGoal(x, id!), lookups(x), goalLookups(x)]);
      return { goal, lk, gl };
    });
    if (!d.goal) notFound();
    const { g, members } = d.goal!;
    const val = (v: string | null, empty = "Nog niet ingevuld") => v?.trim() ? <span>{v}</span> : <span className="text-subtle">{empty}</span>;
    return (
      <>
        <PageHeader title={<><span className="num font-normal text-muted">{g.number} · </span>{g.title}</>} description={g.description ?? undefined}
          accent={g.pillar_number ? `var(--pillar-${g.pillar_number})` : undefined}
          crumbs={[{ label: "Doelstellingen", href: "/doelen" }, { label: g.number }]}
          meta={<><StatusBadge status={g.status} /><Measurable measure={g.measure} target={g.target} />
            {g.kind === "Team & ontwikkeling" && <span className="rounded bg-[color-mix(in_srgb,var(--nav-people)_12%,transparent)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--nav-people)]">Team &amp; ontwikkeling</span>}</>}
          actions={<Dialog trigger="Bewerken" title={`${g.number} bewerken`} wide><GoalForm g={g} lookups={d.lk} gl={d.gl} /></Dialog>} />

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Meetbaar resultaat" />
            <CardBody>
              <div className="grid gap-3 sm:grid-cols-3">
                {[["Indicator", g.measure], ["Nu (nulmeting)", g.baseline], ["Streefwaarde", g.target]].map(([l, v]) => (
                  <div key={l} className="rounded-md border border-line bg-surface-muted/60 p-3">
                    <div className="text-[12px] font-medium uppercase tracking-wide text-muted">{l}</div>
                    <div className="mt-1 text-sm">{val(v as string | null, l === "Nu (nulmeting)" ? "Nog niet gemeten" : "Nog niet ingevuld")}</div>
                  </div>
                ))}
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div><dt className="text-[12px] text-muted">Gereed in</dt><dd>{val(g.due, "Nog niet bepaald")}</dd></div>
                <div><dt className="text-[12px] text-muted">KPI</dt><dd>{g.kpi_id ? <Link className="text-primary hover:underline" href={`/kpis/detail?id=${g.kpi_id}`}>{g.kpi_name}</Link> : <span className="text-subtle">Nog geen KPI gekoppeld</span>}</dd></div>
                <div><dt className="text-[12px] text-muted">Eigenaar</dt><dd><OwnerLabel name={g.owner_name} /></dd></div>
                <div><dt className="text-[12px] text-muted">Team</dt><dd><TeamChip name={g.team_name} code={g.team_code} icon={g.team_icon} /></dd></div>
              </dl>
              <div className="mt-4"><div className="mb-1 text-[12px] text-muted">Status bijwerken</div><GoalStatusButtons id={g.id} status={g.status} /></div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Waar hoort het bij?" />
            <CardBody className="space-y-3 text-sm">
              <div><div className="text-[12px] text-muted">Pijler</div>{g.pillar_number ? <span className="inline-flex items-center gap-2"><PillarChip n={g.pillar_number} /> <Link href={`/pijlers/detail?nr=${g.pillar_number}`} className="hover:underline">{g.pillar_title}</Link></span> : <span className="text-subtle">Teambreed</span>}</div>
              <div><div className="text-[12px] text-muted">Onderwerpen</div>
                {g.topic_id || g.extra_topics.length ? <ul className="space-y-0.5">
                  {g.topic_id && <li><Link href={`/onderwerpen/detail?id=${g.topic_id}`} className="hover:underline"><span className="num text-muted">{g.topic_code}</span> {g.topic_title}</Link></li>}
                  {g.extra_topics.map((t) => <li key={t.id}><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>)}
                </ul> : <span className="text-subtle">Geen</span>}
              </div>
              <div><div className="text-[12px] text-muted">Bronnen</div>
                {g.refs.length ? <ul className="space-y-1">{g.refs.map((r) => <li key={r.id} className="flex items-start gap-2"><RefChip code={r.code} source={r.source} title={r.title} /><span>{r.title}</span></li>)}</ul> : <span className="text-subtle">Geen bron gekoppeld</span>}
                {g.source_note && <p className="mt-2 border-l-2 border-line pl-2 text-[13px] italic text-muted">{g.source_note}</p>}
              </div>
            </CardBody>
          </Card>
        </div>
        <Card className="mt-4">
          <CardHeader title="Wie kan en wil hieraan bijdragen?" description="Kan = kennis of ervaring; wil = interesse of ontwikkelwens. Basis voor taakverdeling en POP-gesprekken." />
          <ContributionEditor goalId={g.id} members={members} />
        </Card>
      </>
    );
  }} />;
}
