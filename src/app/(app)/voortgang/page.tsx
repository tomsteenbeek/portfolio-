"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listMoves, listResults, planContext, summarize, type ResultRow } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { PrintButton } from "@/components/common/print-button";
import { ResultCard } from "@/components/results/result-card";
import { Achieved } from "@/components/results/status";
import { fmtDate } from "@/lib/format";

/** Voortgang: hoeveel resultaten behaald t.o.v. vastgesteld (geen percentages), wat aandacht vraagt en wat is doorgeschoven. Printbaar. */
export default function ProgressPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const ctx = await planContext(x);
      const year = Number(sp.get("jaar")) || ctx.activeYear;
      return { ctx, year, results: await listResults(x, year), moves: await listMoves(x, year) };
    });
    const { year } = d;
    const cell = (rows: ResultRow[]) => { const s = summarize(rows); return s.total ? <span className="num"><strong>{s.achieved}</strong>/{s.total}{s.attention ? <span className="ml-1 text-warn">· {s.attention} !</span> : ""}</span> : <span className="text-subtle">–</span>; };
    const parts = [
      ...d.ctx.pillars.map((p) => ({ key: p.id, label: `${p.number}. ${p.short_title ?? p.title}`, href: `/pijlers/detail?nr=${p.number}`, kind: "strat", rows: d.results.filter((r) => r.pillar_id === p.id) })),
      ...d.ctx.themes.map((t) => ({ key: t.id, label: t.name, href: `/teamontwikkeling/thema?code=${t.code}`, kind: "team", rows: d.results.filter((r) => r.theme_id === t.id) })),
    ];
    const attention = d.results.filter((r) => r.status === "Aandacht vereist" || r.status === "Niet op koers");
    const achieved = d.results.filter((r) => r.status === "Behaald").sort((a, b) => (b.achieved_on ?? "").localeCompare(a.achieved_on ?? ""));
    const dropped = d.results.filter((r) => r.status === "Vervallen");
    const total = summarize(d.results);
    return (
      <>
        <PageHeader title={`Voortgang ${year}`} description="Hoeveel resultaten zijn behaald ten opzichte van wat is vastgesteld, per kwartaal en per pijler of thema. Geschikt voor kwartaalgesprekken en directieoverleg."
          actions={<><PrintButton />{d.ctx.years.length > 1 && d.ctx.years.map((y) => <Link key={y} href={`/voortgang?jaar=${y}`} className={`text-[13px] ${y === year ? "font-semibold" : "text-primary hover:underline"}`}>{y}</Link>)}
            <Link href="/kpis" className="text-[13px] text-primary hover:underline">KPI&apos;s</Link></>} />

        <section aria-label="Per kwartaal" className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[1, 2, 3, 4].map((q) => {
            const s = summarize(d.results.filter((r) => r.quarter === q));
            return <div key={q} className="rounded-lg border border-line bg-surface px-4 py-3"><div className="text-[12px] font-medium text-muted">Q{q} {year}</div>
              <div className="num text-[24px] font-semibold">{s.achieved}<span className="text-[15px] font-normal text-muted"> / {s.total}</span></div>
              <div className="text-[12px] text-muted">behaald{s.attention ? ` · ${s.attention} vragen aandacht` : ""}</div></div>;
          })}
          <div className="rounded-lg border border-line bg-surface-muted px-4 py-3"><div className="text-[12px] font-medium text-muted">Heel {year}</div>
            <div className="num text-[24px] font-semibold">{total.achieved}<span className="text-[15px] font-normal text-muted"> / {total.total}</span></div><Achieved achieved={total.achieved} total={total.total} /></div>
        </section>

        <section aria-labelledby="per" className="mb-6 overflow-x-auto rounded-lg border border-line bg-surface shadow-card">
          <h2 id="per" className="px-4 py-3 text-[16px] font-semibold">Per pijler en ontwikkelthema <span className="text-[12px] font-normal text-muted">(behaald / vastgesteld)</span></h2>
          <table className="w-full text-[13px]"><caption className="sr-only">Behaalde en vastgestelde resultaten per pijler of thema en kwartaal</caption>
            <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr><th className="px-4 py-2 font-medium">Onderdeel</th>{[1, 2, 3, 4].map((q) => <th key={q} className="px-3 py-2 font-medium">Q{q}</th>)}<th className="px-3 py-2 font-medium">Jaar</th></tr></thead>
            <tbody>
              {(["strat", "team"] as const).map((k) => [
                <tr key={k}><th colSpan={6} scope="colgroup" className="px-4 pb-1 pt-3 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: k === "strat" ? "var(--brand-primary)" : "var(--nav-people)" }}>{k === "strat" ? "Strategische ontwikkeling" : "Team- en afdelingsontwikkeling"}</th></tr>,
                ...parts.filter((p) => p.kind === k).map((p) => (
                  <tr key={p.key} className="border-t border-line"><th scope="row" className="px-4 py-2 text-left font-normal"><Link href={p.href} className="hover:underline">{p.label}</Link></th>
                    {[1, 2, 3, 4].map((q) => <td key={q} className="px-3 py-2">{cell(p.rows.filter((r) => r.quarter === q))}</td>)}<td className="px-3 py-2">{cell(p.rows)}</td></tr>
                )),
              ])}
            </tbody>
          </table>
          <p className="px-4 py-2 text-[12px] text-muted">! = aantal resultaten met status ‘Aandacht vereist’ of ‘Niet op koers’. Vervallen resultaten tellen niet mee.</p>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="aandacht" className="rounded-lg border border-line bg-surface shadow-card">
            <h2 id="aandacht" className="border-b border-line px-4 py-3 text-[16px] font-semibold">Vraagt aandacht ({attention.length})</h2>
            <ul className="space-y-2 p-3">{attention.map((r) => <li key={r.id}><ResultCard r={r} ctx={d.ctx} showPart />{r.progress_note && <p className="mt-1 px-1 text-[12px] text-muted">{r.progress_note}</p>}</li>)}
              {attention.length === 0 && <li className="px-1 text-sm text-muted">Geen resultaten die aandacht vragen.</li>}</ul>
          </section>
          <section aria-labelledby="behaald" className="rounded-lg border border-line bg-surface shadow-card">
            <h2 id="behaald" className="border-b border-line px-4 py-3 text-[16px] font-semibold">Behaald ({achieved.length})</h2>
            <ul className="px-4 py-1 text-sm">{achieved.map((r) => <li key={r.id} className="flex justify-between gap-3 border-t border-line py-2 first:border-t-0"><span><span className="text-ok" aria-hidden>✓ </span>{r.title}
              <span className="block text-[12px] text-muted">{r.pillar_number ? `Pijler ${r.pillar_number}` : r.theme_name} · Q{r.quarter}</span></span><span className="text-[12px] text-muted">{fmtDate(r.achieved_on)}</span></li>)}
              {achieved.length === 0 && <li className="py-3 text-muted">Nog niets als behaald geregistreerd.</li>}</ul>
          </section>
          <section aria-labelledby="door" className="rounded-lg border border-line bg-surface shadow-card">
            <h2 id="door" className="border-b border-line px-4 py-3 text-[16px] font-semibold">Doorgeschoven ({d.moves.length})</h2>
            <ul className="px-4 py-1 text-sm">{d.moves.map((m) => <li key={m.id} className="border-t border-line py-2 first:border-t-0">{m.title} <span className="text-muted">Q{m.from_quarter} {m.from_year} → Q{m.to_quarter} {m.to_year}</span>
              {m.note && <span className="block text-[12px] text-muted">{m.note}</span>}</li>)}
              {d.moves.length === 0 && <li className="py-3 text-muted">Niets doorgeschoven.</li>}</ul>
          </section>
          {dropped.length > 0 && (
            <section aria-labelledby="verv" className="rounded-lg border border-line bg-surface shadow-card">
              <h2 id="verv" className="border-b border-line px-4 py-3 text-[16px] font-semibold">Vervallen ({dropped.length})</h2>
              <ul className="px-4 py-1 text-sm">{dropped.map((r) => <li key={r.id} className="border-t border-line py-2 first:border-t-0">{r.title}{r.progress_note && <span className="block text-[12px] text-muted">{r.progress_note}</span>}</li>)}</ul>
            </section>
          )}
        </div>
      </>
    );
  }} />;
}
