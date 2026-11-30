"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarDetail } from "@/server/queries/overview";
import { listMoves, listResults, planContext } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { Text } from "@/components/ui/dl";
import { PillarForm } from "@/components/pillar-form";
import { PrintButton } from "@/components/common/print-button";
import { PartView } from "@/components/results/part-view";
import { LevelBar, RefChip } from "@/components/strategy/chips";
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
      const [results, moves] = await Promise.all([listResults(x), listMoves(x, year)]);
      return { ...detail, ctx, year, qr: results.filter((r) => r.pillar_id === detail.p.id), moves: moves.filter((m) => m.pillar_id === detail.p.id) };
    });
    if (!d) notFound();
    const { p } = d;
    const deep = (
      <div className="grid gap-6 text-[13px] lg:grid-cols-2">
        <div><h3 className="mb-1 font-semibold">Ambitieniveau: van → naar</h3><LevelBar now={p.level_now} target={p.level_target} />
          <p className="mt-2"><span className="text-muted">Nu: </span><Text value={p.level_now_text} /></p><p><span className="text-muted">Naartoe: </span><Text value={p.level_target_text} /></p>
          {d.refs.filter((r) => r.kind === "Van-naar").map((r) => <p key={r.id} className="mt-1"><RefChip code={r.code} source={r.source} /> {r.title}: {r.from_text} → {r.to_text}</p>)}</div>
        <div><h3 className="mb-1 font-semibold">Gewenste resultaten (meerjarig)</h3><ul className="list-disc pl-5">{d.results.map((r, i) => <li key={i}>{r.text}</li>)}</ul></div>
        <div><h3 className="mb-1 font-semibold">Onderliggende onderwerpen ({d.topics.length})</h3>
          <ul className="columns-1 gap-4 sm:columns-2">{d.topics.map((t) => <li key={t.id} className="break-inside-avoid py-0.5"><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>)}</ul></div>
        <div className="space-y-4">
          <div><h3 className="mb-1 font-semibold">Meetbare resultaten (achtergrond)</h3>
            <ul className="space-y-1">{d.goals.map((g) => <li key={g.id} className="flex justify-between gap-2"><Link href={`/doelen/detail?id=${g.id}`} className="hover:underline">{g.title}</Link><StatusBadge status={g.status} /></li>)}
              {d.goals.length === 0 && <li className="text-muted">Geen.</li>}</ul></div>
          <div><h3 className="mb-1 font-semibold">A3-jaarplan en M&amp;I</h3>
            <ul className="space-y-1">{d.refs.filter((r) => r.kind !== "Van-naar").map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />{r.title}</li>)}
              {d.refs.length === 0 && <li className="text-muted">Geen bronnen gekoppeld.</li>}</ul></div>
          <div><h3 className="mb-1 font-semibold">KPI&apos;s ({d.kpis.length})</h3>
            <ul>{d.kpis.map((k) => <li key={k.id}><Link href={`/kpis/detail?id=${k.id}`} className="hover:underline">{k.name}</Link></li>)}{d.kpis.length === 0 && <li className="text-muted">Nog op te stellen.</li>}</ul></div>
        </div>
      </div>
    );
    return (
      <>
        <PageHeader eyebrow={`Strategische pijler ${p.number}`} title={p.title} description={p.objective} accent={`var(--pillar-${p.number})`}
          crumbs={[{ label: "Strategie", href: "/strategie" }, { label: `Pijler ${p.number}` }]}
          meta={<span className="text-[13px] text-muted">Verantwoordelijke: <strong className="text-ink"><OwnerLabel name={p.owner_name} /></strong></span>}
          actions={<><PrintButton /><Dialog trigger="Bewerken" triggerVariant="ghost" title={`Pijler ${p.number} bewerken`} wide><PillarForm p={p} results={d.results.map((r) => r.text)} team={d.ctx.team} /></Dialog></>} />
        <PartView part={`p:${p.id}`} ambition={p.ambition_year ?? p.level_target_text} objectives={d.ctx.objectives.filter((o) => o.pillar_id === p.id)}
          results={d.qr} moves={d.moves} year={d.year} ctx={d.ctx} deep={deep} />
      </>
    );
  }} />;
}
