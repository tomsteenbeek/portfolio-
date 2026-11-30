"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarDetail } from "@/server/queries/overview";
import { listObjectives, listPortfolio, rollupHealth } from "@/server/queries/portfolio";
import { teamOptions } from "@/server/queries/team";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { TabLinks } from "@/components/ui/tabs";
import { Text } from "@/components/ui/dl";
import { PillarForm } from "@/components/pillar-form";
import { PrintButton } from "@/components/common/print-button";
import { Health, NextMilestone, Priority, period } from "@/components/portfolio/status";
import { Timeline } from "@/components/portfolio/timeline";
import { LevelBar, RefChip, TeamChip } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";
import { QUARTERS } from "@/lib/domain";
import { fmtNumber } from "@/lib/format";

const TABS = [{ key: "overzicht", label: "Overzicht" }, { key: "doelstellingen", label: "Doelstellingen" }, { key: "projecten", label: "Projecten" },
  { key: "roadmap", label: "Roadmap" }, { key: "verdieping", label: "Verdieping" }];

/** Uniforme pijlerpagina. Het tabblad Overzicht is voldoende om de pijler in een managementoverleg te bespreken. */
export default function PillarPage() {
  return <AsyncPage render={async (sp) => {
    const nr = Number(sp.get("nr"));
    if (!Number.isInteger(nr)) notFound();
    const tab = TABS.some((t) => t.key === sp.get("tab")) ? sp.get("tab")! : "overzicht";
    const d = await db(async (x) => {
      const detail = await pillarDetail(x, nr);
      if (!detail) return null;
      const [objectives, portfolio, team] = await Promise.all([listObjectives(x, nr), listPortfolio(x), teamOptions(x)]);
      return { ...detail, objectives, portfolio: portfolio.filter((p) => p.pillar_number === nr), team };
    });
    if (!d) notFound();
    const { p } = d;
    const active = d.portfolio.filter((x) => ["Now", "Next"].includes(x.priority ?? "")).sort((a, b) => (a.priority === b.priority ? 0 : a.priority === "Now" ? -1 : 1));
    const base = `/pijlers/detail?nr=${nr}`;
    const color = `var(--pillar-${nr})`;
    const year = 2027;

    const objectiveList = (full: boolean) => (
      <ul className="grid gap-3 md:grid-cols-2">
        {d.objectives.map((o) => {
          const proj = d.portfolio.filter((x) => x.objective_id === o.id && ["Now", "Next"].includes(x.priority ?? ""));
          const shown = full ? proj : proj.slice(0, 3);
          return (
            <li key={o.id} className="rounded-lg border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/doelstellingen/detail?id=${o.id}`} className="font-medium leading-snug hover:text-primary hover:underline"><span className="num mr-1 text-muted">{o.code}</span>{o.title}</Link>
                <Health value={o.health} short updated={o.health_updated_at} />
              </div>
              {full && <p className="mt-2 text-[13px] text-muted">{o.desired_result ?? "Gewenst resultaat nog te beschrijven."}</p>}
              <div className="mt-2 flex flex-wrap gap-x-4 text-[12px] text-muted">
                <span>Realisatie: <strong className="text-ink">{o.due ?? "nog niet bepaald"}</strong></span>
                <span>Eigenaar: <strong className="text-ink"><OwnerLabel name={o.owner_name} empty="nog niet bepaald" /></strong></span>
              </div>
              {shown.length > 0 && (
                <ul className="mt-2 space-y-0.5 border-t border-line pt-2 text-[13px]">
                  {shown.map((x) => <li key={x.id} className="flex items-center gap-2"><Priority value={x.priority} /><Link href={`/projecten/detail?id=${x.id}`} className="truncate hover:underline">{x.name}</Link></li>)}
                  {!full && proj.length > 3 && <li className="text-[12px] text-muted">+ {proj.length - 3} meer</li>}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    );

    const projectTable = (rows: typeof active) => (
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]"><caption className="sr-only">Projecten</caption>
          <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
            <th className="px-4 py-2 font-medium">Project</th><th className="px-3 py-2 font-medium">Eigenaar</th><th className="px-3 py-2 font-medium">Prioriteit</th>
            <th className="px-3 py-2 font-medium">Gezondheid</th><th className="px-3 py-2 font-medium">Planning</th><th className="px-3 py-2 font-medium">Eerstvolgende mijlpaal</th></tr></thead>
          <tbody>{rows.map((x) => (
            <tr key={x.id} className="border-t border-line align-top">
              <td className="px-4 py-2"><Link href={`/projecten/detail?id=${x.id}`} className="font-medium hover:underline">{x.name}</Link>
                {x.objective_code && <span className="block text-[12px] text-muted">{x.objective_code} {x.objective_title}</span>}</td>
              <td className="px-3 py-2"><OwnerLabel name={x.lead_name} empty="–" /></td>
              <td className="px-3 py-2"><Priority value={x.priority} /></td>
              <td className="px-3 py-2"><Health value={x.health} short updated={x.health_updated_at} /></td>
              <td className="num px-3 py-2 whitespace-nowrap text-muted">{period(x.start_date, x.end_date)}</td>
              <td className="px-3 py-2"><NextMilestone m={x.next_milestone} /></td>
            </tr>))}</tbody>
        </table>
        {rows.length === 0 && <p className="px-4 py-6 text-sm text-muted">Geen projecten in uitvoering of op korte termijn.</p>}
      </div>
    );

    const deep: [string, React.ReactNode][] = [
      ["Ambitieniveau: van → naar", <div key="a"><LevelBar now={p.level_now} target={p.level_target} />
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><div className="text-[12px] text-muted">Nu</div><Text value={p.level_now_text} /></div><div><div className="text-[12px] text-muted">Naartoe</div><Text value={p.level_target_text} /></div></div>
        {d.refs.filter((r) => r.kind === "Van-naar").map((r) => <p key={r.id} className="mt-2 text-[13px]"><RefChip code={r.code} source={r.source} /> {r.title}: {r.from_text} → {r.to_text}</p>)}</div>],
      [`Onderliggende onderwerpen (${d.topics.length})`, <ul key="o" className="columns-1 gap-6 text-[13px] md:columns-2">{d.topics.map((t) => <li key={t.id} className="break-inside-avoid py-0.5"><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>)}</ul>],
      [`Meetbare resultaten (${d.goals.length})`, <ul key="g" className="space-y-1 text-[13px]">{d.goals.map((g) => <li key={g.id} className="flex items-center justify-between gap-2"><Link href={`/doelen/detail?id=${g.id}`} className="hover:underline">{g.title}</Link><StatusBadge status={g.status} /></li>)}</ul>],
      [`KPI's (${d.kpis.length})`, d.kpis.length ? <ul key="k" className="space-y-1 text-[13px]">{d.kpis.map((k) => <li key={k.id}><Link href={`/kpis/detail?id=${k.id}`} className="hover:underline">{k.name}</Link> <span className="text-muted">· actueel {k.latest === null ? "onbekend" : fmtNumber(k.latest)}</span></li>)}</ul> : <p key="k" className="text-[13px] text-muted">Nog geen KPI&apos;s; op te stellen in overleg.</p>],
      ["Gewenste resultaten en meerjarenambitie", <div key="r" className="text-[13px]"><ul className="list-disc pl-5">{d.results.map((r, i) => <li key={i}>{r.text}</li>)}</ul><p className="mt-2 whitespace-pre-wrap"><Text value={p.ambition_multi_year} /></p></div>],
      ["Achtergrond: A3-jaarplan en M&I", <ul key="b" className="space-y-1 text-[13px]">{d.refs.filter((r) => r.kind !== "Van-naar").map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />{r.title}</li>)}{d.refs.length === 0 && <li className="text-muted">Geen bronnen gekoppeld.</li>}</ul>],
      ["Teams", <div key="t" className="flex flex-wrap gap-1.5">{d.teams.map((t) => <TeamChip key={t.id} name={t.name} code={t.code} icon={t.icon} />)}</div>],
    ];

    return (
      <>
        <PageHeader eyebrow={`Pijler ${p.number}`} title={p.title} description={p.objective} accent={color}
          crumbs={[{ label: "Strategie", href: "/strategie" }, { label: `Pijler ${p.number}` }]}
          meta={<><span className="text-[13px] text-muted">Verantwoordelijke: <strong className="text-ink"><OwnerLabel name={p.owner_name} /></strong></span>
            <Health value={rollupHealth(d.portfolio)} /><span className="text-[13px] text-muted">{d.portfolio.filter((x) => x.priority === "Now").length} actieve projecten</span></>}
          actions={<><PrintButton /><Dialog trigger="Bewerken" triggerVariant="ghost" title={`Pijler ${p.number} bewerken`} wide><PillarForm p={p} results={d.results.map((r) => r.text)} team={d.team} /></Dialog></>} />
        <TabLinks base={base} active={tab} tabs={TABS.map((t) => ({ ...t, count: t.key === "doelstellingen" ? d.objectives.length : t.key === "projecten" ? active.length : undefined }))} />

        {tab === "overzicht" && (
          <div className="space-y-5">
            {(p.ambition_year || p.level_target_text) && (
              <p className="rounded-lg border border-line bg-surface px-5 py-3 text-[15px]"><span className="block text-[12px] font-semibold uppercase tracking-wide text-muted">Ambitie 2027</span>{p.ambition_year ?? p.level_target_text}</p>
            )}
            <section aria-labelledby="ov-doel"><h2 id="ov-doel" className="mb-2 text-[15px] font-semibold">Strategische doelstellingen</h2>{objectiveList(false)}</section>
            <Card><CardHeader title="Actieve projecten" description="In uitvoering (Now) en eerstvolgend (Next)" actions={<Link href={`${base}&tab=projecten`} className="text-[13px] text-primary hover:underline">Alle projecten</Link>} />
              {projectTable(active.slice(0, 8))}</Card>
          </div>
        )}

        {tab === "doelstellingen" && objectiveList(true)}

        {tab === "projecten" && (
          <Card><CardHeader title="Projecten in uitvoering of op korte termijn" actions={<Link href={`/portfolio?pijler=${nr}`} className="inline-flex items-center gap-1 text-[13px] text-primary hover:underline">Volledig portfolio voor deze pijler <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>} />
            {projectTable(active)}</Card>
        )}

        {tab === "roadmap" && (
          <Card><CardHeader title={`Roadmap ${year}`} description="Projecten (Now en Next) en mijlpalen per kwartaal" />
            <CardBody>
              <Timeline from={`${year}-01-01`} to={`${year}-12-31`} compact
                items={active.map((x) => ({ id: x.id, label: x.name, href: `/projecten/detail?id=${x.id}`, start: x.start_date, end: x.end_date, health: x.health, priority: x.priority,
                  group: x.objective_code ? `${x.objective_code} ${x.objective_title}` : "Zonder doelstelling",
                  milestones: x.next_milestone ? [{ title: x.next_milestone.title, date: x.next_milestone.due_date, done: false }] : [] }))} />
              <div className="mt-4 grid gap-2 sm:grid-cols-4">
                {QUARTERS.map((q, i) => (
                  <div key={q} className="rounded-md border border-line p-3 text-[13px]"><div className="text-[12px] font-semibold text-muted">Q{i + 1} {year} · beoogd resultaat</div>
                    {p[`ambition_${q}`] ?? <span className="text-subtle">Nog in te vullen</span>}</div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {tab === "verdieping" && (
          <div className="space-y-3">
            {deep.map(([title, body], i) => (
              <details key={i} className="rounded-lg border border-line bg-surface shadow-card"><summary className="cursor-pointer px-5 py-3 font-medium">{title}</summary><div className="border-t border-line px-5 py-4">{body}</div></details>
            ))}
            <p className="text-[12px] text-muted">Risico&apos;s, afhankelijkheden en historie staan bij de afzonderlijke projecten.</p>
          </div>
        )}
      </>
    );
  }} />;
}
