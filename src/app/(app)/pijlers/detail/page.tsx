"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarDetail } from "@/server/queries/overview";
import { listMeasurables, listMoves, listResults, planContext } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { PillarForm } from "@/components/pillar-form";
import { PrintButton } from "@/components/common/print-button";
import { PartView } from "@/components/results/part-view";
import { OwnerLabel } from "@/components/team/owner-select";

/** Uniforme pijlerpagina: ambitie, doelstellingen, resultaten per kwartaal, optionele verdieping. Geen projectinformatie. */
export default function PillarPage() {
  return <AsyncPage render={async (sp) => {
    const nr = Number(sp.get("nr"));
    if (!Number.isInteger(nr)) notFound();
    const d = await db(async (x) => {
      const detail = await pillarDetail(x, nr);
      if (!detail) return null;
      const ctx = await planContext(x);
      const year = Number(sp.get("jaar")) || ctx.activeYear;
      const [results, moves, measurables] = await Promise.all([listResults(x), listMoves(x, year), listMeasurables(x, { pillarId: detail.p.id })]);
      return { ...detail, ctx, year, measurables, qr: results.filter((r) => r.pillar_id === detail.p.id), moves: moves.filter((m) => m.pillar_id === detail.p.id) };
    });
    if (!d) notFound();
    const { p } = d;
    const deep = (
      <div className="grid gap-6 text-[13px] lg:grid-cols-3">
        <div><h3 className="mb-1 font-semibold">Gewenste resultaten (meerjarig)</h3><ul className="list-disc pl-5">{d.results.map((r, i) => <li key={i}>{r.text}</li>)}</ul></div>
        <div><h3 className="mb-1 font-semibold">Onderliggende onderwerpen ({d.topics.length})</h3>
          <ul>{d.topics.map((t) => <li key={t.id} className="py-0.5"><span className="num text-muted">{t.code}</span> {t.title}</li>)}</ul></div>
        <div><h3 className="mb-1 font-semibold">KPI&apos;s ({d.kpis.length})</h3>
          <ul>{d.kpis.map((k) => <li key={k.id}><Link href={`/kpis/detail?id=${k.id}`} className="hover:underline">{k.name}</Link></li>)}{d.kpis.length === 0 && <li className="text-muted">Nog op te stellen.</li>}</ul></div>
      </div>
    );
    return (
      <>
        <PageHeader eyebrow={`Strategische pijler ${p.number}`} title={p.title} description={p.objective} accent={`var(--pillar-${p.number})`}
          crumbs={[{ label: "Strategie", href: "/strategie" }, { label: `Pijler ${p.number}` }]}
          meta={<span className="text-[13px] text-muted">Verantwoordelijke: <strong className="text-ink"><OwnerLabel name={p.owner_name} /></strong></span>}
          actions={<><PrintButton /><Dialog trigger="Bewerken" triggerVariant="ghost" title={`Pijler ${p.number} bewerken`} wide><PillarForm p={p} results={d.results.map((r) => r.text)} team={d.ctx.team} /></Dialog></>} />
        <PartView part={`p:${p.id}`} ambition={p.ambition_year ?? p.level_target_text} objectives={d.ctx.objectives.filter((o) => o.pillar_id === p.id)}
          results={d.qr} moves={d.moves} year={d.year} ctx={d.ctx} deep={deep} measurables={d.measurables} sources={d.refs} />
      </>
    );
  }} />;
}
