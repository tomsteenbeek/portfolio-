"use client";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listPortfolio } from "@/server/queries/portfolio";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Dialog } from "@/components/ui/dialog";
import { ProjectForm } from "@/components/projects/project-form";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { ExportButtons } from "@/components/common/export-buttons";

/** Eén centraal portfolio voor alle projecten en initiatieven van Digitale Informatie. */
export default function PortfolioPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const [rows, lk, teams] = await Promise.all([listPortfolio(x), lookups(x),
        x.query<{ id: string; code: string; name: string; wip_limit: number | null }>(`select id, code, name, wip_limit from teams order by sort_order`)]);
      return { rows, lk, teams };
    });
    return (
      <>
        <PageHeader title="Portfolio" description="Alle projecten en initiatieven op één plek. Prioriteit (Now, Next, Later), uitvoeringsstatus en gezondheid zijn aparte eigenschappen. De taken zelf staan in Planner."
          actions={<><ExportButtons report="portfolio" /><Dialog trigger="Nieuw project" triggerVariant="primary" title="Nieuw project of initiatief" wide><ProjectForm lookups={d.lk} /></Dialog></>} />
        <PortfolioView rows={d.rows} pillars={d.lk.pillars} teams={d.teams}
          init={{ view: sp.get("weergave") ?? undefined, pillar: sp.get("pijler") ?? undefined, team: sp.get("team") ?? undefined, priority: sp.get("prioriteit") ?? undefined }} />
      </>
    );
  }} />;
}
