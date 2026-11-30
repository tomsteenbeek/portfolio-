"use client";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listMeasurables, listMoves, listResults, planContext, rollup, summarize } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { PrintButton } from "@/components/common/print-button";
import { PartView } from "@/components/results/part-view";
import { Achieved, ResultStatus } from "@/components/results/status";
import { TeamAmbitionForm, ThemeForm } from "@/components/results/theme-forms";

/**
 * Team- en afdelingsontwikkeling: een afzonderlijke ontwikkelrichting naast de zeven pijlers.
 * Teamambitie → ontwikkelthema → doelstelling → kwartaalresultaat.
 */
export default function TeamDevelopmentPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const ctx = await planContext(x);
      const year = Number(sp.get("jaar")) || ctx.activeYear;
      const measurables = Object.fromEntries(await Promise.all(ctx.themes.map(async (t) => [t.id, await listMeasurables(x, { themeId: t.id })] as const)));
      return { ctx, year, measurables, results: (await listResults(x)).filter((r) => r.theme_id), moves: (await listMoves(x, year)).filter((m) => m.theme_id) };
    });
    const yr = d.results.filter((r) => r.year === d.year);
    return (
      <>
        <PageHeader eyebrow="Team- en afdelingsontwikkeling" title="Hoe ontwikkelen wij ons als afdeling?"
          description={d.ctx.teamAmbition || "Hoe ontwikkelen wij ons als team en afdeling om onze verantwoordelijkheden en ambities waar te kunnen maken?"}
          actions={<><PrintButton /><Dialog trigger="Ambitie bewerken" triggerVariant="ghost" title="Ambitie teamontwikkeling" wide><TeamAmbitionForm value={d.ctx.teamAmbition} /></Dialog>
            <Dialog trigger="Thema toevoegen" triggerVariant="ghost" title="Ontwikkelthema toevoegen"><ThemeForm /></Dialog></>} />
        <p className="mb-5 flex items-start gap-2 rounded-md bg-surface-muted px-4 py-2.5 text-[13px] text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Alleen organisatorische doelstellingen en geaggregeerde resultaten (bijvoorbeeld ‘alle geplande POP-gesprekken gevoerd’). Geen inhoud uit individuele personeelsgesprekken.
        </p>
        <nav aria-label="Ontwikkelthema's" className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {d.ctx.themes.map((t) => {
            const rows = yr.filter((r) => r.theme_id === t.id);
            const s = summarize(rows);
            return (
              <a key={t.id} href={`#${t.code}`} className="rounded-lg border border-line bg-surface p-3 hover:border-line-strong" style={{ boxShadow: "inset 3px 0 0 var(--nav-people)" }}>
                <span className="block font-medium">{t.name}</span>
                <span className="mt-1 flex items-center justify-between gap-2"><Achieved achieved={s.achieved} total={s.total} /><ResultStatus status={rollup(rows)} short /></span>
              </a>
            );
          })}
        </nav>
        <div className="space-y-10">
          {d.ctx.themes.map((t) => (
            <section key={t.id} id={t.code} aria-labelledby={`h-${t.code}`} className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b-2 pb-2" style={{ borderColor: "var(--nav-people)" }}>
                <h2 id={`h-${t.code}`} className="text-[20px] font-semibold">{t.name}</h2>
                <Dialog trigger="Thema bewerken" triggerSize="sm" triggerVariant="ghost" title={`${t.name} bewerken`}><ThemeForm t={t} /></Dialog>
              </div>
              {t.description && <p className="mb-3 text-[13px] text-muted">{t.description}</p>}
              <PartView part={`t:${t.id}`} ambition={t.ambition} objectives={d.ctx.objectives.filter((o) => o.theme_id === t.id)}
                results={d.results.filter((r) => r.theme_id === t.id)} moves={d.moves.filter((m) => m.theme_id === t.id)} year={d.year} ctx={d.ctx}
                measurables={d.measurables[t.id]?.length ? d.measurables[t.id] : undefined} />
            </section>
          ))}
        </div>
        <p className="mt-8 text-[12px] text-muted">Teamresultaten die eerder als ‘Team &amp; ontwikkeling’ waren vastgelegd, staan nu als doelstelling onder het passende thema. Zie ook <Link href="/doelen" className="text-primary hover:underline">meetbare resultaten</Link>.</p>
      </>
    );
  }} />;
}
