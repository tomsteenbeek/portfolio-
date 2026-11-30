"use client";
import Link from "next/link";
import { Compass, UsersRound } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { currentQuarter, listResults, planContext } from "@/server/queries/results";
import { PrintButton } from "@/components/common/print-button";
import { ResultCard } from "@/components/results/result-card";
import { Hero, HeroLink, PILLAR_ICON, THEME_ICON, Tile, firstSentence, themeColor } from "@/components/results/visual";

/** Dashboard: de ambitie, strategische ontwikkeling en teamontwikkeling als beeld, aandachtspunten en de focus van dit kwartaal. */
export default function DashboardPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ ctx: await planContext(x), results: await listResults(x) }));
    const cq = currentQuarter();
    const focus = d.results.filter((r) => r.year === cq.year && r.quarter === cq.quarter && r.is_focus).slice(0, 5);
    const attention = d.results.filter((r) => (r.status === "Aandacht vereist" || r.status === "Niet op koers") &&
      (r.year < cq.year || (r.year === cq.year && r.quarter <= cq.quarter)));
    const objCount = (pred: (o: (typeof d.ctx.objectives)[number]) => boolean) => d.ctx.objectives.filter(pred).length;
    const n = (k: number) => `${k} doelstelling${k === 1 ? "" : "en"}`;

    return (
      <>
        <Hero eyebrow={`Digitale Informatie · Jaarplan ${d.ctx.activeYear}`} title="Van reactief beheer naar proactieve regie"
          text="Een betrouwbare digitale basis voor een toekomstbestendige gemeente." from="var(--brand-primary)" to="var(--pillar-6)" corner={<PrintButton />}>
          <HeroLink href="/jaarplan" primary>Jaarplan {d.ctx.activeYear}</HeroLink>
          <HeroLink href="/strategie">Strategie</HeroLink>
          <HeroLink href="/teamontwikkeling">Teamontwikkeling</HeroLink>
        </Hero>

        <section aria-labelledby="strat" className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><h2 id="strat" className="text-[22px] font-semibold">Strategische ontwikkeling</h2>
              <p className="text-[14px] text-muted">Wat willen wij betekenen en realiseren voor de gemeentelijke organisatie?</p></div>
            <Link href="/strategie" className="text-[14px] text-primary hover:underline">Alle pijlers</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.ctx.pillars.map((p) => (
              <Tile key={p.id} href={`/pijlers/detail?nr=${p.number}`} color={`var(--pillar-${p.number})`} Icon={PILLAR_ICON[p.number] ?? Compass}
                eyebrow={`Pijler ${p.number}`} title={p.short_title ?? p.title} text={firstSentence(p.ambition_year) || firstSentence(p.objective)} footer={n(objCount((o) => o.pillar_id === p.id))} />
            ))}
          </ul>
        </section>

        <section aria-labelledby="team" className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><h2 id="team" className="text-[22px] font-semibold">Team- en afdelingsontwikkeling</h2>
              <p className="text-[14px] text-muted">{d.ctx.teamAmbition || "Hoe ontwikkelen wij ons als team en afdeling om onze ambities waar te maken?"}</p></div>
            <Link href="/teamontwikkeling" className="text-[14px] text-primary hover:underline">Alle thema&apos;s</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {d.ctx.themes.map((t, i) => (
              <Tile key={t.id} href={`/teamontwikkeling/thema?code=${t.code}`} color={themeColor(i)} Icon={THEME_ICON[t.code] ?? UsersRound}
                eyebrow="Ontwikkelthema" title={t.name} text={firstSentence(t.ambition) || firstSentence(t.description)} footer={n(objCount((o) => o.theme_id === t.id))} />
            ))}
          </ul>
        </section>

        {attention.length > 0 && (
          <section aria-labelledby="aandacht" className="mt-10 rounded-xl border border-[var(--own-capacity)] bg-surface p-5 shadow-card">
            <h2 id="aandacht" className="text-[18px] font-semibold">Managementaandacht</h2>
            <p className="mb-3 text-[13px] text-muted">Resultaten waarvoor bijsturing, ondersteuning of een besluit nodig is</p>
            <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{attention.map((r) => <li key={r.id}><ResultCard r={r} ctx={d.ctx} showPart /></li>)}</ul>
          </section>
        )}

        <section aria-labelledby="focus" className="mt-10">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="focus" className="text-[18px] font-semibold">Focus van dit kwartaal <span className="font-normal text-muted">· Q{cq.quarter} {cq.year}</span></h2>
            <Link href={`/jaarplan?weergave=kwartaal&kwartaal=${cq.year}-Q${cq.quarter}`} className="text-[13px] text-primary hover:underline">Naar het jaarplan</Link></div>
          {focus.length ? <ol className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">{focus.map((r) => <li key={r.id}><ResultCard r={r} ctx={d.ctx} showPart /></li>)}</ol>
            : <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-4 text-[13px] text-muted">Nog geen focus vastgesteld. Open in het jaarplan een resultaat en kies ‘Focus van dit kwartaal’ (maximaal vijf).</p>}
        </section>
      </>
    );
  }} />;
}
