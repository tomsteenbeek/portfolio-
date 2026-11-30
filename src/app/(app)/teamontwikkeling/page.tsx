"use client";
import { ShieldCheck, UsersRound } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { measurableCounts, planContext } from "@/server/queries/results";
import { Dialog } from "@/components/ui/dialog";
import { PrintButton } from "@/components/common/print-button";
import { TeamAmbitionForm, ThemeForm } from "@/components/results/theme-forms";
import { Hero, HeroLink, THEME_ICON, Tile, firstSentence, themeColor } from "@/components/results/visual";

const lightBtn = "rounded-full border border-white/60 px-4 py-2 text-[14px] font-medium text-white hover:bg-white/10";

/** Team- en afdelingsontwikkeling: teamambitie en de ontwikkelthema's als tegels. Elk thema heeft een eigen pagina. */
export default function TeamDevelopmentPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ ctx: await planContext(x), counts: await measurableCounts(x) }));
    return (
      <>
        <Hero eyebrow="Team- en afdelingsontwikkeling" title="Hoe ontwikkelen wij ons als afdeling?"
          text={d.ctx.teamAmbition || "Hoe ontwikkelen wij ons als team en afdeling om onze verantwoordelijkheden en ambities waar te kunnen maken?"}
          from="var(--nav-people)" to="var(--pillar-4)" corner={<PrintButton />}>
          <HeroLink href="/jaarplan" primary>Jaarplan {d.ctx.activeYear}</HeroLink>
          <Dialog trigger="Ambitie bewerken" triggerClassName={lightBtn} title="Ambitie teamontwikkeling" wide><TeamAmbitionForm value={d.ctx.teamAmbition} /></Dialog>
          <Dialog trigger="Thema toevoegen" triggerClassName={lightBtn} title="Ontwikkelthema toevoegen"><ThemeForm /></Dialog>
        </Hero>
        <p className="mt-6 flex items-start gap-2 rounded-md bg-surface-muted px-4 py-2.5 text-[13px] text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Alleen organisatorische doelstellingen en geaggregeerde resultaten (bijvoorbeeld ‘alle geplande POP-gesprekken gevoerd’). Geen inhoud uit individuele personeelsgesprekken.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {d.ctx.themes.map((t, i) => {
            const objs = d.ctx.objectives.filter((o) => o.theme_id === t.id);
            const c = d.counts[t.id] ?? { total: 0, planned: 0 };
            return (
              <Tile key={t.id} href={`/teamontwikkeling/thema?code=${t.code}`} color={themeColor(i)} Icon={THEME_ICON[t.code] ?? UsersRound}
                eyebrow="Ontwikkelthema" title={t.name} text={firstSentence(t.ambition) || firstSentence(t.description)}
                footer={<>{c.total} meetbare resultaten · <strong className="text-ink">{c.planned}</strong> ingepland</>}>
                {objs.length > 0 && <ul className="mt-3 space-y-1 border-t border-line pt-2 text-[12px]">
                  {objs.map((o) => <li key={o.id} className="flex gap-1.5"><span className="num w-8 shrink-0 font-semibold text-muted">{o.code}</span><span className="line-clamp-1">{o.title}</span></li>)}
                </ul>}
              </Tile>
            );
          })}
        </ul>
      </>
    );
  }} />;
}
