"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { getObjectiveDetail, listMeasurables, listMoves, listResults, planContext } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { ObjectiveForm } from "@/components/strategy/objective-form";
import { QuarterGrid } from "@/components/results/quarter-grid";
import { Achieved } from "@/components/results/status";
import { OwnerLabel } from "@/components/team/owner-select";
import { summarize } from "@/server/queries/results";

/** Doelstelling: gewenst resultaat, eigenaar en de kwartaalresultaten die eraan bijdragen. */
export default function ObjectivePage() {
  return <AsyncPage render={async (sp) => {
    const id = sp.get("id");
    if (!id) notFound();
    const d = await db(async (x) => {
      const det = await getObjectiveDetail(x, id!);
      if (!det) return null;
      const ctx = await planContext(x);
      const [results, moves, ms] = await Promise.all([listResults(x), listMoves(x, ctx.activeYear),
        listMeasurables(x, det.o.theme_id ? { themeId: det.o.theme_id } : { pillarId: det.o.pillar_id ?? undefined })]);
      return { ...det, ctx, measurables: ms.filter((m) => m.objective_id === id), results: results.filter((r) => r.objective_id === id), moves: moves.filter((m) => results.some((r) => r.id === m.result_id && r.objective_id === id)) };
    });
    if (!d) notFound();
    const { o } = d;
    const isTeam = !!o.theme_id;
    const year = d.ctx.activeYear;
    const s = summarize(d.results.filter((r) => r.year === year));
    return (
      <>
        <PageHeader eyebrow={`Doelstelling ${o.code}`} title={o.title} accent={isTeam ? "var(--nav-people)" : `var(--pillar-${o.pillar_number})`}
          crumbs={isTeam ? [{ label: "Teamontwikkeling", href: "/teamontwikkeling" }, { label: o.theme_name ?? "", href: `/teamontwikkeling/thema?code=${o.theme_code}` }, { label: o.code }]
            : [{ label: "Strategie", href: "/strategie" }, { label: `Pijler ${o.pillar_number}`, href: `/pijlers/detail?nr=${o.pillar_number}` }, { label: o.code }]}
          meta={<Achieved achieved={s.achieved} total={s.total} />}
          actions={<Dialog trigger="Bewerken" triggerVariant="ghost" title={`Doelstelling ${o.code}`} wide><ObjectiveForm o={o} team={d.ctx.team} /></Dialog>} />
        <dl className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface p-4 sm:col-span-3"><dt className="text-[12px] font-medium text-muted">Gewenst resultaat</dt>
            <dd className="mt-1 text-[15px]">{o.desired_result ?? <span className="text-subtle">Nog te beschrijven</span>}</dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">Eigenaar</dt><dd className="mt-1"><OwnerLabel name={o.owner_name} /></dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">Beoogde realisatie</dt><dd className="mt-1">{o.due ?? <span className="text-subtle">Nog niet bepaald</span>}</dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">{isTeam ? "Ontwikkelthema" : "Pijler"}</dt>
            <dd className="mt-1">{isTeam ? <Link href={`/teamontwikkeling/thema?code=${o.theme_code}`} className="hover:underline">{o.theme_name}</Link> : <Link href={`/pijlers/detail?nr=${o.pillar_number}`} className="hover:underline">{o.pillar_number}. {o.pillar_title}</Link>}</dd></div>
        </dl>
        <h2 className="mb-2 text-[16px] font-semibold">Resultaten per kwartaal {year}</h2>
        <QuarterGrid results={d.results} moves={d.moves} year={year} ctx={d.ctx} part={isTeam ? `t:${o.theme_id}` : `p:${o.pillar_id}`} objectiveId={o.id} measurables={d.measurables} />
        {(d.topics.length > 0 || d.goals.length > 0) && (
          <details className="mt-5 rounded-lg border border-line bg-surface">
            <summary className="cursor-pointer px-5 py-3 font-medium">Verdieping <span className="font-normal text-muted">({d.topics.length} onderwerpen, {d.goals.length} meetbare resultaten)</span></summary>
            <div className="grid gap-6 border-t border-line px-5 py-4 text-[13px] lg:grid-cols-2">
              <ul>{d.topics.map((t) => <li key={t.id} className="py-0.5"><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>)}</ul>
              <ul className="space-y-1">{d.goals.map((g) => <li key={g.id} className="flex justify-between gap-2"><Link href={`/doelen/detail?id=${g.id}`} className="hover:underline">{g.title}</Link><StatusBadge status={g.status} /></li>)}</ul>
            </div>
          </details>
        )}
      </>
    );
  }} />;
}
