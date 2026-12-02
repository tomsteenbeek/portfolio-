"use client";
import { useState } from "react";
import { FileDown } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { db } from "@/lib/auth/current-user";
import { exportSite } from "@/lib/site-export";

/** Hele dashboard exporteren als één HTML-bestand (alle pagina's uit het menu en alle doelstellingen). */
export function ExportSiteButton() {
  const toast = useToast();
  const [state, setState] = useState<{ done: number; total: number } | null>(null);
  const run = async () => {
    setState({ done: 0, total: 0 });
    try {
      const ids = await db((x) => x.query<{ id: string }>(`select id from objectives where archived_at is null order by code`));
      const html = await exportSite(ids.map((r) => r.id), (done, total) => setState({ done, total }));
      const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = `Digitale-Informatie-dashboard-${new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" })}.html`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast("ok", "Export gedownload");
    } catch {
      toast("error", "Exporteren is niet gelukt. Probeer het opnieuw.");
    } finally { setState(null); }
  };
  return (
    <button type="button" onClick={run} disabled={!!state} title="Hele dashboard als één HTML-bestand downloaden, om te delen"
      className="export-hide no-print ml-auto hidden shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] text-ink hover:border-line-strong disabled:opacity-70 md:inline-flex">
      <FileDown className="h-4 w-4" aria-hidden />
      {state ? (state.total ? `Exporteren… ${state.done}/${state.total}` : "Exporteren…") : "Exporteren als HTML"}
    </button>
  );
}
