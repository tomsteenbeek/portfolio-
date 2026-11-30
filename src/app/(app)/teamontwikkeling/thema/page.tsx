"use client";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listMeasurables, listMoves, listResults, planContext, themeRefs } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { PrintButton } from "@/components/common/print-button";
import { PartView } from "@/components/results/part-view";
import { THEME_ICON, themeColor } from "@/components/results/visual";
import { ThemeForm } from "@/components/results/theme-forms";

/** Pagina per ontwikkelthema, met dezelfde opbouw als een strategische pijler. */
export default function ThemePage() {
  return <AsyncPage render={async (sp) => {
    const code = sp.get("code") ?? "";
    const d = await db(async (x) => {
      const ctx = await planContext(x);
      const t = ctx.themes.find((th) => th.code === code);
      if (!t) return null;
      const year = Number(sp.get("jaar")) || ctx.activeYear;
      const [results, moves, measurables, refs] = await Promise.all([listResults(x), listMoves(x, year), listMeasurables(x, { themeId: t.id }), themeRefs(x, t.code)]);
      return { ctx, t, year, measurables, refs, results: results.filter((r) => r.theme_id === t.id), moves: moves.filter((m) => m.theme_id === t.id) };
    });
    if (!d) notFound();
    const { t } = d;
    return (
      <>
        <PageHeader eyebrow="Ontwikkelthema" title={t.name} description={t.description ?? undefined} accent="var(--nav-people)"
          crumbs={[{ label: "Teamontwikkeling", href: "/teamontwikkeling" }, { label: t.name }]}
          actions={<><PrintButton /><Dialog trigger="Bewerken" triggerVariant="ghost" title={`${t.name} bewerken`}><ThemeForm t={t} /></Dialog></>} />
        <PartView part={`t:${t.id}`} ambition={t.ambition} objectives={d.ctx.objectives.filter((o) => o.theme_id === t.id)}
          results={d.results} moves={d.moves} year={d.year} ctx={d.ctx} measurables={d.measurables} sources={d.refs}
          color={themeColor(Math.max(0, d.ctx.themes.findIndex((x) => x.id === t.id)))} Icon={THEME_ICON[t.code]} />
      </>
    );
  }} />;
}
