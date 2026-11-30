"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listObjectives } from "@/server/queries/portfolio";
import { pillarSummaries } from "@/server/queries/overview";
import { PageHeader } from "@/components/ui/page-header";
import { Health } from "@/components/portfolio/status";

/** Strategie: één ambitie, zeven pijlers, per pijler de strategische doelstellingen. */
export default function StrategyPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ pillars: await pillarSummaries(x), objectives: await listObjectives(x) }));
    return (
      <>
        <PageHeader eyebrow="Strategie · Jaarplan 2027" title="Van reactief beheer naar proactieve regie"
          description="Een betrouwbare digitale basis voor een toekomstbestendige gemeente. Zeven pijlers, elk met vier strategische doelstellingen." />
        <div className="space-y-4">
          {d.pillars.map((p) => {
            const obj = d.objectives.filter((o) => o.pillar_number === p.number);
            return (
              <section key={p.id} aria-labelledby={`p${p.number}`} className="rounded-lg border border-line bg-surface shadow-card" style={{ borderLeft: `4px solid var(--pillar-${p.number})` }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-4">
                  <h2 id={`p${p.number}`} className="text-[17px] font-semibold"><span className="text-muted">{p.number}.</span> <Link href={`/pijlers/detail?nr=${p.number}`} className="hover:text-primary hover:underline">{p.title}</Link></h2>
                  <Link href={`/pijlers/detail?nr=${p.number}`} className="text-[13px] text-primary hover:underline">Pijler openen</Link>
                </div>
                <p className="px-5 text-[13px] text-muted">{p.objective}</p>
                <ul className="mt-3 grid border-t border-line md:grid-cols-2">
                  {obj.map((o) => (
                    <li key={o.id} className="flex items-start gap-3 border-b border-line px-5 py-2.5 md:odd:border-r">
                      <span className="num mt-0.5 w-8 shrink-0 text-[12px] font-semibold text-muted">{o.code}</span>
                      <span className="min-w-0 flex-1">
                        <Link href={`/doelstellingen/detail?id=${o.id}`} className="text-[14px] hover:text-primary hover:underline">{o.title}</Link>
                        <span className="num block text-[12px] text-muted">{o.projects_now} actief · {o.projects_next} next · {o.topics} onderwerpen</span>
                      </span>
                      <Health value={o.health} short updated={o.health_updated_at} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <section aria-labelledby="verdieping" className="mt-8">
          <h2 id="verdieping" className="mb-2 text-[15px] font-semibold">Verdieping</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-[13px]">
            {[["/onderwerpen", "Alle 122 onderwerpen", "Inventarisatie en strategische backlog"], ["/doelen", "Meetbare resultaten", "Indicatoren en streefwaarden onder de doelstellingen"],
              ["/ambitie", "Ambitieniveau van → naar", "Waar staan we, waar willen we naartoe"], ["/bronnen", "A3-jaarplan & M&I-rapport", "Waar de doelstellingen vandaan komen"]].map(([h, t, s]) => (
              <li key={h}><Link href={h} className="block h-full rounded-lg border border-line bg-surface p-3 hover:border-line-strong"><span className="font-medium">{t}</span><span className="block text-muted">{s}</span></Link></li>
            ))}
          </ul>
        </section>
      </>
    );
  }} />;
}
