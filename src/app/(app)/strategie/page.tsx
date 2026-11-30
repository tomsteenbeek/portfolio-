"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listResults, planContext, rollup, summarize } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Achieved, ResultStatus } from "@/components/results/status";

/** Strategische ontwikkeling: één ambitie, zeven pijlers, per pijler de doelstellingen en hun resultaten in het actieve jaar. */
export default function StrategyPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ ctx: await planContext(x), results: await listResults(x) }));
    const year = d.ctx.activeYear;
    const yr = d.results.filter((r) => r.year === year);
    return (
      <>
        <PageHeader eyebrow="Strategische ontwikkeling" title="Van reactief beheer naar proactieve regie"
          description="Wat willen wij als Digitale Informatie betekenen en realiseren voor de gemeentelijke organisatie? Zeven pijlers, elk met hun doelstellingen." />
        <div className="space-y-4">
          {d.ctx.pillars.map((p) => {
            const rows = yr.filter((r) => r.pillar_id === p.id);
            const s = summarize(rows);
            return (
              <section key={p.id} aria-labelledby={`p${p.number}`} className="rounded-lg border border-line bg-surface shadow-card" style={{ borderLeft: `4px solid var(--pillar-${p.number})` }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-4">
                  <h2 id={`p${p.number}`} className="text-[17px] font-semibold"><span className="text-muted">{p.number}.</span> <Link href={`/pijlers/detail?nr=${p.number}`} className="hover:text-primary hover:underline">{p.title}</Link></h2>
                  <span className="flex items-center gap-3"><Achieved achieved={s.achieved} total={s.total} /><ResultStatus status={rollup(rows)} short /></span>
                </div>
                <p className="px-5 text-[13px] text-muted">{p.ambition_year ?? p.objective}</p>
                <ul className="mt-3 grid border-t border-line md:grid-cols-2">
                  {d.ctx.objectives.filter((o) => o.pillar_id === p.id).map((o) => {
                    const os = summarize(rows.filter((r) => r.objective_id === o.id));
                    return (
                      <li key={o.id} className="flex items-start gap-3 border-b border-line px-5 py-2.5 md:odd:border-r">
                        <span className="num mt-0.5 w-8 shrink-0 text-[12px] font-semibold text-muted">{o.code}</span>
                        <Link href={`/doelstellingen/detail?id=${o.id}`} className="min-w-0 flex-1 text-[14px] hover:text-primary hover:underline">{o.title}</Link>
                        <span className="num whitespace-nowrap text-[12px] text-muted">{os.total ? `${os.achieved}/${os.total}` : "–"}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
        <section aria-labelledby="verdieping" className="mt-8">
          <h2 id="verdieping" className="mb-2 text-[15px] font-semibold">Verdieping</h2>
          <ul className="grid gap-2 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
            {[["/onderwerpen", "Alle 122 onderwerpen", "Inventarisatie en strategische backlog"], ["/ambitie", "Ambitieniveau van → naar", "Waar staan we, waar willen we naartoe"],
              ["/bronnen", "A3-jaarplan & M&I-rapport", "Waar de doelstellingen vandaan komen"], ["/doelen", "Meetbare resultaten", "Indicatoren en streefwaarden (achtergrond)"]].map(([h, t, s]) => (
              <li key={h}><Link href={h} className="block h-full rounded-lg border border-line bg-surface p-3 hover:border-line-strong"><span className="font-medium">{t}</span><span className="block text-muted">{s}</span></Link></li>
            ))}
          </ul>
        </section>
      </>
    );
  }} />;
}
