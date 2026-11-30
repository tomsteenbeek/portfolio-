"use client";
import Link from "next/link";
import { ArrowRight, Archive, BrainCircuit, Compass, GraduationCap, HandHelping, Handshake, HeartHandshake, Map, Megaphone, Server, ShieldCheck, UsersRound, Workflow, type LucideIcon } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { currentQuarter, listResults, planContext } from "@/server/queries/results";
import { PrintButton } from "@/components/common/print-button";
import { ResultCard } from "@/components/results/result-card";

const PILLAR_ICON: Record<number, LucideIcon> = { 1: Compass, 2: ShieldCheck, 3: Server, 4: BrainCircuit, 5: Archive, 6: HandHelping, 7: Map };
const THEME_ICON: Record<string, LucideIcon> = { T1: GraduationCap, T2: Megaphone, T3: Handshake, T4: Workflow, T5: HeartHandshake, T6: UsersRound };
const firstSentence = (s: string | null) => (s ? (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim() : "");

/** Tegel voor een pijler of ontwikkelthema: kleurvlak met icoon, naam, ambitie in één zin, aantal doelstellingen. */
function Tile({ href, color, Icon, eyebrow, title, text, count }: { href: string; color: string; Icon: LucideIcon; eyebrow: string; title: string; text: string; count: number }) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:-translate-y-0.5">
        <div className="relative flex h-20 items-end px-4 pb-3" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, white))` }}>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/90">{eyebrow}</span>
          <Icon className="absolute right-4 top-3 h-9 w-9 text-white/90" aria-hidden strokeWidth={1.6} />
        </div>
        <div className="flex flex-1 flex-col px-4 py-3">
          <h3 className="text-[16px] font-semibold leading-snug group-hover:text-primary">{title}</h3>
          <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted">{text}</p>
          <span className="mt-auto flex items-center justify-between pt-3 text-[12px] text-muted">
            <span>{count} doelstelling{count === 1 ? "" : "en"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden style={{ color }} />
          </span>
        </div>
      </Link>
    </li>
  );
}

/** Dashboard: de ambitie, strategische ontwikkeling en teamontwikkeling als beeld, aandachtspunten en de focus van dit kwartaal. */
export default function DashboardPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ ctx: await planContext(x), results: await listResults(x) }));
    const cq = currentQuarter();
    const focus = d.results.filter((r) => r.year === cq.year && r.quarter === cq.quarter && r.is_focus).slice(0, 5);
    const attention = d.results.filter((r) => (r.status === "Aandacht vereist" || r.status === "Niet op koers") &&
      (r.year < cq.year || (r.year === cq.year && r.quarter <= cq.quarter)));
    const objCount = (pred: (o: (typeof d.ctx.objectives)[number]) => boolean) => d.ctx.objectives.filter(pred).length;

    return (
      <>
        <header className="relative overflow-hidden rounded-2xl px-6 py-8 text-white shadow-card sm:px-10 sm:py-10"
          style={{ background: "linear-gradient(120deg, var(--brand-primary) 0%, color-mix(in srgb, var(--brand-primary) 70%, var(--pillar-6)) 60%, var(--pillar-6) 100%)" }}>
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative max-w-3xl">
            <div className="text-[12px] font-semibold uppercase tracking-[0.15em] text-white/80">Digitale Informatie · Jaarplan {d.ctx.activeYear}</div>
            <h1 className="mt-2 text-[30px] font-semibold leading-tight !text-white sm:text-[36px]">Van reactief beheer naar proactieve regie</h1>
            <p className="mt-2 text-[16px] text-white/90">Een betrouwbare digitale basis voor een toekomstbestendige gemeente.</p>
            <div className="no-print mt-6 flex flex-wrap gap-2">
              <Link href="/jaarplan" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-primary hover:bg-white/90">Jaarplan {d.ctx.activeYear} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="/strategie" className="rounded-full border border-white/60 px-4 py-2 text-[14px] font-medium text-white hover:bg-white/10">Strategie</Link>
              <Link href="/teamontwikkeling" className="rounded-full border border-white/60 px-4 py-2 text-[14px] font-medium text-white hover:bg-white/10">Teamontwikkeling</Link>
            </div>
          </div>
          <div className="no-print absolute right-4 top-4 hidden sm:block [&_button]:border-white/50 [&_button]:bg-white/10 [&_button]:text-white"><PrintButton /></div>
        </header>

        <section aria-labelledby="strat" className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><h2 id="strat" className="text-[22px] font-semibold">Strategische ontwikkeling</h2>
              <p className="text-[14px] text-muted">Wat willen wij betekenen en realiseren voor de gemeentelijke organisatie?</p></div>
            <Link href="/strategie" className="text-[14px] text-primary hover:underline">Alle pijlers</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.ctx.pillars.map((p) => (
              <Tile key={p.id} href={`/pijlers/detail?nr=${p.number}`} color={`var(--pillar-${p.number})`} Icon={PILLAR_ICON[p.number] ?? Compass}
                eyebrow={`Pijler ${p.number}`} title={p.short_title ?? p.title} text={firstSentence(p.ambition_year) || firstSentence(p.objective)} count={objCount((o) => o.pillar_id === p.id)} />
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
              <Tile key={t.id} href={`/teamontwikkeling#${t.code}`} color={i % 2 ? "color-mix(in srgb, var(--nav-people) 80%, var(--pillar-4))" : "var(--nav-people)"}
                Icon={THEME_ICON[t.code] ?? UsersRound} eyebrow="Ontwikkelthema" title={t.name} text={firstSentence(t.ambition) || firstSentence(t.description)} count={objCount((o) => o.theme_id === t.id)} />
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
