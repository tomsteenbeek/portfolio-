"use client";
import { useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { db } from "@/lib/auth/current-user";
import { listMeasurables, listResults, planContext } from "@/server/queries/results";
import { buildPlanHtml } from "@/lib/export-html";

/** Downloadt een momentopname van het jaarplan als zelfstandig HTML-bestand (om te mailen; werkt zonder internet). */
export function ExportHtmlButton({ year }: { year: number }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const d = await db(async (x) => {
        const ctx = await planContext(x);
        const [results, measurables] = await Promise.all([listResults(x, year), listMeasurables(x, { all: true })]);
        return { ctx, results, measurables };
      });
      const html = buildPlanHtml({
        year, exportedAt: new Date(),
        parts: [
          ...d.ctx.pillars.map((p) => ({ key: p.id, kind: "strat" as const, label: `${p.number}. ${p.title}`, ambition: p.ambition_year,
            objectives: d.ctx.objectives.filter((o) => o.pillar_id === p.id) })),
          ...d.ctx.themes.map((t) => ({ key: t.id, kind: "team" as const, label: t.name, ambition: t.ambition,
            objectives: d.ctx.objectives.filter((o) => o.theme_id === t.id) })),
        ],
        measurables: d.measurables,
        results: d.results.map((r) => ({ ...r, partKey: (r.pillar_id ?? r.theme_id)! })),
      });
      const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = `Jaarplan-${year}-Digitale-Informatie-${new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" })}.html`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast("ok", "HTML-bestand gedownload");
    } catch {
      toast("error", "Exporteren is niet gelukt. Probeer het opnieuw.");
    } finally { setBusy(false); }
  };
  return <Button size="sm" className="no-print" onClick={run} disabled={busy}><FileDown className="h-4 w-4" aria-hidden />{busy ? "Bezig…" : "Exporteren als HTML"}</Button>;
}
