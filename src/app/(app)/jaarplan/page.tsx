"use client";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { currentQuarter, listMoves, listResults, listSteps, planContext } from "@/server/queries/results";
import { PageHeader } from "@/components/ui/page-header";
import { PlanMatrix } from "@/components/results/plan-matrix";

/** Het integrale jaarplan: strategische ontwikkeling en teamontwikkeling, per kwartaal. */
export default function AnnualPlanPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const ctx = await planContext(x);
      const year = Number(sp.get("jaar")) || ctx.activeYear;
      return { ctx, year, results: await listResults(x, year), moves: await listMoves(x, year), steps: await listSteps(x, year) };
    });
    const m = /^(\d{4})-Q([1-4])$/.exec(sp.get("kwartaal") ?? "");
    const cur = currentQuarter();
    const quarter = m ? Number(m[2]) : cur.year === d.year ? cur.quarter : 1;
    const year = m ? Number(m[1]) : d.year;
    return (
      <>
        <PageHeader title={`Jaarplan ${year}`} description="Welke resultaten willen we wanneer behalen? Strategische ontwikkeling en team- en afdelingsontwikkeling in één overzicht. Klik op een resultaat om het bij te werken." />
        <PlanMatrix results={d.results} moves={d.moves} steps={d.steps} ctx={d.ctx} init={{ year, view: sp.get("weergave") ?? "jaar", quarter }} />
      </>
    );
  }} />;
}
