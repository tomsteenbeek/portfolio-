"use client";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { currentQuarter, listResults, planContext, rollup, summarize, type ResultRow } from "@/server/queries/results";
import { PrintButton } from "@/components/common/print-button";
import { ResultCard } from "@/components/results/result-card";
import { Achieved, ResultStatus } from "@/components/results/status";
import { fmtDate } from "@/lib/format";

const firstSentence = (s: string | null) => (s ? (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim() : "");
const shift = (y: number, q: number, d: number) => { const i = y * 4 + (q - 1) + d; return { year: Math.floor(i / 4), quarter: (i % 4) + 1 }; };

/** Dashboard: ambitie, het geselecteerde kwartaal, strategische en teamontwikkeling naast elkaar, focus, behaald en aandacht. */
export default function DashboardPage() {
  return <AsyncPage render={async (sp) => {
    const m = /^(\d{4})-Q([1-4])$/.exec(sp.get("kwartaal") ?? "");
    const sel = m ? { year: Number(m[1]), quarter: Number(m[2]) } : currentQuarter();
    const d = await db(async (x) => ({ ctx: await planContext(x), results: await listResults(x) }));
    const inQ = d.results.filter((r) => r.year === sel.year && r.quarter === sel.quarter);
    const sum = summarize(inQ);
    const focus = inQ.filter((r) => r.is_focus).slice(0, 5);
    const achieved = d.results.filter((r) => r.status === "Behaald").sort((a, b) => (b.achieved_on ?? "").localeCompare(a.achieved_on ?? "")).slice(0, 6);
    const attention = d.results.filter((r) => (r.status === "Aandacht vereist" || r.status === "Niet op koers") &&
      (r.year < sel.year || (r.year === sel.year && r.quarter <= sel.quarter)));
    const prev = shift(sel.year, sel.quarter, -1), next = shift(sel.year, sel.quarter, 1);
    const href = (p: { year: number; quarter: number }) => `/?kwartaal=${p.year}-Q${p.quarter}`;
    const cur = currentQuarter();
    const isCurrent = cur.year === sel.year && cur.quarter === sel.quarter;

    const partRow = (key: string, href: string, title: string, sub: string, rows: ResultRow[], color?: string) => {
      const s = summarize(rows);
      return (
        <li key={key}>
          <Link href={href} className="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-line px-4 py-2.5 first:border-t-0 hover:bg-surface-muted/60"
            style={color ? { boxShadow: `inset 3px 0 0 ${color}` } : undefined}>
            <span className="min-w-0"><span className="block font-medium leading-snug">{title}</span>
              {sub && <span className="block truncate text-[12px] text-muted">{sub}</span>}</span>
            <span className="flex flex-col items-end gap-0.5 text-right">
              <span className="num text-[12px] text-muted">{s.total ? `${s.total} resultaat${s.total === 1 ? "" : "en"}` : "–"}</span>
              <ResultStatus status={rollup(rows)} short />
            </span>
          </Link>
        </li>
      );
    };

    return (
      <>
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-muted">Digitale Informatie · Jaarplan {d.ctx.activeYear}</div>
            <h1 className="mt-1 text-[24px] font-semibold leading-snug">Van reactief beheer naar proactieve regie</h1>
            <p className="text-[15px] text-muted">Een betrouwbare digitale basis voor een toekomstbestendige gemeente.</p>
          </div>
          <PrintButton />
        </header>

        <section aria-labelledby="kwartaal" className="rounded-lg border border-line bg-surface p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Link href={href(prev)} aria-label={`Vorig kwartaal: Q${prev.quarter} ${prev.year}`} className="rounded-md border border-line p-1.5 hover:border-line-strong"><ChevronLeft className="h-4 w-4" aria-hidden /></Link>
              <h2 id="kwartaal" className="text-[22px] font-semibold">Q{sel.quarter} {sel.year}</h2>
              <Link href={href(next)} aria-label={`Volgend kwartaal: Q${next.quarter} ${next.year}`} className="rounded-md border border-line p-1.5 hover:border-line-strong"><ChevronRight className="h-4 w-4" aria-hidden /></Link>
              {isCurrent ? <span className="rounded bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">huidig kwartaal</span>
                : <Link href="/" className="text-[12px] text-primary hover:underline">naar huidig kwartaal</Link>}
            </div>
            <Link href={`/jaarplan?weergave=kwartaal&kwartaal=${sel.year}-Q${sel.quarter}`} className="text-[13px] text-primary hover:underline">Alle resultaten van dit kwartaal</Link>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[["Vastgestelde resultaten", sum.total, ""], ["Behaald", sum.achieved, "text-ok"], ["Op koers", sum.onTrack, "text-primary"], ["Vragen aandacht", sum.attention, sum.attention ? "text-warn" : ""]].map(([l, v, c]) => (
              <div key={l as string} className="rounded-md bg-surface-muted px-3 py-2"><dt className="text-[12px] text-muted">{l}</dt><dd className={`num text-[26px] font-semibold leading-tight ${c}`}>{v}</dd></div>
            ))}
          </dl>
          {sum.total === 0 && <p className="mt-3 text-[13px] text-muted">Voor dit kwartaal zijn nog geen resultaten vastgelegd. Voeg ze toe in het <Link href="/jaarplan" className="text-primary hover:underline">jaarplan</Link>.</p>}
        </section>

        <section aria-labelledby="focus" className="mt-6">
          <h2 id="focus" className="mb-2 text-[17px] font-semibold">Focus van dit kwartaal</h2>
          {focus.length ? (
            <ol className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">{focus.map((r) => <li key={r.id}><ResultCard r={r} ctx={d.ctx} showPart /></li>)}</ol>
          ) : <p className="rounded-lg border border-dashed border-line bg-surface px-4 py-4 text-[13px] text-muted">Nog geen focus vastgesteld. Open een resultaat en kies ‘Focus van dit kwartaal’ (maximaal vijf).</p>}
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="strat" className="rounded-lg border border-line bg-surface shadow-card">
            <div className="flex items-baseline justify-between border-b border-line px-4 py-3"><h2 id="strat" className="text-[16px] font-semibold">Strategische ontwikkeling</h2>
              <Link href="/strategie" className="text-[13px] text-primary hover:underline">Strategie</Link></div>
            <ul>{d.ctx.pillars.map((p) => partRow(p.id, `/pijlers/detail?nr=${p.number}`, `${p.number}. ${p.short_title ?? p.title}`, firstSentence(p.ambition_year ?? p.objective),
              inQ.filter((r) => r.pillar_id === p.id), `var(--pillar-${p.number})`))}</ul>
          </section>
          <section aria-labelledby="team" className="rounded-lg border border-line bg-surface shadow-card">
            <div className="flex items-baseline justify-between border-b border-line px-4 py-3"><h2 id="team" className="text-[16px] font-semibold">Team- en afdelingsontwikkeling</h2>
              <Link href="/teamontwikkeling" className="text-[13px] text-primary hover:underline">Teamontwikkeling</Link></div>
            {d.ctx.teamAmbition && <p className="border-b border-line px-4 py-2 text-[13px] text-muted">{d.ctx.teamAmbition}</p>}
            <ul>{d.ctx.themes.map((t) => partRow(t.id, `/teamontwikkeling#${t.code}`, t.name, firstSentence(t.ambition) || firstSentence(t.description), inQ.filter((r) => r.theme_id === t.id), "var(--nav-people)"))}</ul>
          </section>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="behaald" className="rounded-lg border border-line bg-surface shadow-card">
            <div className="flex items-baseline justify-between border-b border-line px-4 py-3"><h2 id="behaald" className="text-[16px] font-semibold">Behaalde resultaten</h2>
              <Achieved achieved={d.results.filter((r) => r.year === sel.year && r.status === "Behaald").length} total={summarize(d.results.filter((r) => r.year === sel.year)).total} /></div>
            <ul className="px-4 py-1 text-sm">
              {achieved.map((r) => <li key={r.id} className="flex justify-between gap-3 border-t border-line py-2 first:border-t-0"><span className="min-w-0"><span className="text-ok" aria-hidden>✓ </span>{r.title}
                <span className="block text-[12px] text-muted">{r.pillar_number ? `Pijler ${r.pillar_number}` : r.theme_name} · Q{r.quarter} {r.year}</span></span>
                <span className="whitespace-nowrap text-[12px] text-muted">{fmtDate(r.achieved_on)}</span></li>)}
              {achieved.length === 0 && <li className="py-3 text-muted">Nog geen resultaten als behaald geregistreerd.</li>}
            </ul>
          </section>
          {attention.length > 0 && (
            <section aria-labelledby="aandacht" className="rounded-lg border border-[var(--own-capacity)] bg-surface shadow-card">
              <div className="border-b border-line px-4 py-3"><h2 id="aandacht" className="text-[16px] font-semibold">Managementaandacht</h2>
                <p className="text-[12px] text-muted">Resultaten waarvoor bijsturing, ondersteuning of een besluit nodig is</p></div>
              <ul className="space-y-2 p-3">{attention.map((r) => <li key={r.id}><ResultCard r={r} ctx={d.ctx} showPart />
                {r.progress_note && <p className="mt-1 px-1 text-[12px] text-muted">{r.progress_note}</p>}</li>)}</ul>
            </section>
          )}
        </div>
      </>
    );
  }} />;
}
