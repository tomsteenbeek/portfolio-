"use client";
import Link from "next/link";
import { Compass } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { measurableCounts, planContext } from "@/server/queries/results";
import { PrintButton } from "@/components/common/print-button";
import { Hero, HeroLink, PILLAR_ICON, Tile, firstSentence } from "@/components/results/visual";

/** Strategische ontwikkeling: één ambitie en zeven pijlers als tegels, met hun doelstellingen en meetbare resultaten. */
export default function StrategyPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ ctx: await planContext(x), counts: await measurableCounts(x) }));
    return (
      <>
        <Hero eyebrow="Strategische ontwikkeling" title="Van reactief beheer naar proactieve regie"
          text="Wat willen wij als Digitale Informatie betekenen en realiseren voor de gemeentelijke organisatie? Zeven pijlers, elk met hun doelstellingen en meetbare resultaten."
          from="var(--pillar-1)" to="var(--pillar-3)" corner={<PrintButton />}>
          <HeroLink href="/jaarplan" primary>Jaarplan {d.ctx.activeYear}</HeroLink>
          <HeroLink href="/bronnen">A3-jaarplan &amp; M&amp;I</HeroLink>
        </Hero>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {d.ctx.pillars.map((p) => {
            const objs = d.ctx.objectives.filter((o) => o.pillar_id === p.id);
            const c = d.counts[p.id] ?? { total: 0, planned: 0 };
            return (
              <Tile key={p.id} href={`/pijlers/detail?nr=${p.number}`} color={`var(--pillar-${p.number})`} Icon={PILLAR_ICON[p.number] ?? Compass}
                eyebrow={`Pijler ${p.number}`} title={p.title} text={firstSentence(p.ambition_year) || firstSentence(p.objective)}
                footer={<>{c.total} meetbare resultaten · <strong className="text-ink">{c.planned}</strong> ingepland</>}>
                <ul className="mt-3 space-y-1 border-t border-line pt-2 text-[12px]">
                  {objs.map((o) => <li key={o.id} className="flex gap-1.5"><span className="num w-6 shrink-0 font-semibold text-muted">{o.code}</span><span className="line-clamp-1">{o.title}</span></li>)}
                </ul>
              </Tile>
            );
          })}
        </ul>
        <section aria-labelledby="verdieping" className="mt-10">
          <h2 id="verdieping" className="mb-2 text-[15px] font-semibold">Verdieping</h2>
          <ul className="grid gap-2 text-[13px] sm:grid-cols-3">
            {[["/onderwerpen", "Alle 122 onderwerpen", "Inventarisatie en strategische backlog"],
              ["/bronnen", "A3-jaarplan & M&I-rapport", "Waar de doelstellingen vandaan komen"], ["/doelen", "Alle meetbare resultaten", "Indicatoren en streefwaarden"]].map(([h, t, s]) => (
              <li key={h}><Link href={h} className="block h-full rounded-lg border border-line bg-surface p-3 hover:border-line-strong"><span className="font-medium">{t}</span><span className="block text-muted">{s}</span></Link></li>
            ))}
          </ul>
        </section>
      </>
    );
  }} />;
}
