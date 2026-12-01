"use client";
import Link from "next/link";
import { useState } from "react";
import { Star, X } from "lucide-react";
import { endDrag, startDrag } from "./dnd";
import { Dialog, useDialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { cn } from "@/components/ui/cn";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { archiveResult, moveResult, setResultFocus, updateResultStatus } from "@/server/actions/results";
import { RESULT_STATUSES, type PlanContext, type ResultRow } from "@/server/queries/results";
import { OwnerLabel } from "@/components/team/owner-select";
import { RESULT_STYLE, ResultStatus } from "./status";
import { ResultForm, periodOptions } from "./result-form";

/** Snel bijwerken: status + toelichting, doorschuiven, focus. Volledig bewerken via ‘Alle gegevens’. */
function QuickUpdate({ r, ctx }: { r: ResultRow; ctx: PlanContext }) {
  const toast = useToast();
  const close = useDialogClose();
  const [status, setStatus] = useState(r.status);
  const [note, setNote] = useState(r.progress_note ?? "");
  const [period, setPeriod] = useState(`${r.year}-Q${r.quarter}`);
  const [full, setFull] = useState(false);
  const done = (ok: boolean, msg: string) => { toast(ok ? "ok" : "error", msg); if (ok) { refreshData(); close?.(); } };
  if (full) return <ResultForm r={r} ctx={ctx} />;
  return (
    <div className="space-y-4">
      <div className="text-sm">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
          <span>{r.pillar_number ? `Pijler ${r.pillar_number} · ${r.pillar_title}` : `Teamontwikkeling · ${r.theme_name}`}</span>
          {r.objective_code && <Link href={`/doelstellingen/detail?id=${r.objective_id}`} className="hover:underline">· {r.objective_code} {r.objective_title}</Link>}
        </div>
        {r.description && <p className="mt-1">{r.description}</p>}
        <dl className="mt-2 grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2">
          <div><dt className="inline text-muted">Verantwoordelijke: </dt><dd className="inline"><OwnerLabel name={r.owner_name} /></dd></div>
          <div><dt className="inline text-muted">Geldt voor: </dt><dd className="inline">{r.scope_team_name ? `Team ${r.scope_team_name}` : "Hele afdeling"}{r.teams.length ? ` · betrokken: ${r.teams.map((t) => t.name).join(", ")}` : ""}</dd></div>
          {r.success_criteria && <div className="sm:col-span-2"><dt className="inline text-muted">Succescriteria: </dt><dd className="inline">{r.success_criteria}</dd></div>}
          {r.dependencies && <div className="sm:col-span-2"><dt className="inline text-muted">Afhankelijk van: </dt><dd className="inline">{r.dependencies}</dd></div>}
          {(r.original_year !== r.year || r.original_quarter !== r.quarter) && <div className="sm:col-span-2 text-muted">Oorspronkelijk gepland in Q{r.original_quarter} {r.original_year}</div>}
          {r.achieved_on && <div className="text-ok">Behaald op {fmtDate(r.achieved_on)}</div>}
          <div className="text-[12px] text-subtle">{r.status_updated_at ? `Laatst bijgewerkt ${fmtDateTime(r.status_updated_at)}` : "Nog niet bijgewerkt"}</div>
        </dl>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Status</legend>
        <div className="flex flex-wrap gap-1.5">
          {RESULT_STATUSES.filter((s) => s !== "Doorgeschoven").map((s) => (
            <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}
              className={cn("rounded-full border px-2.5 py-1 text-[12px]", status === s ? "border-ink bg-surface-muted font-semibold" : "border-line hover:border-line-strong")}>
              <ResultStatus status={s} />
            </button>
          ))}
        </div>
        {status === "Behaald" && !r.success_criteria && <p className="mt-1 text-[12px] text-warn">Er zijn geen succescriteria vastgelegd; behaald = aan het gewenste resultaat voldaan.</p>}
        <label htmlFor={`qn-${r.id}`} className="mt-3 block text-[13px] text-muted">Toelichting op de voortgang</label>
        <textarea id={`qn-${r.id}`} className={cn(inputClass, "mt-1 min-h-16")} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button className="mt-2" variant="primary" onClick={async () => { const x = await updateResultStatus(r.id, status, note); done(x.ok, x.ok ? x.message ?? "" : x.error); }}>Opslaan</Button>
      </fieldset>
      <div className="flex flex-wrap items-end gap-2 border-t border-line pt-3">
        <label className="text-[13px] text-muted">Doorschuiven naar
          <select className={cn(inputClass, "mt-1 h-8 w-36 py-0 text-[13px]")} value={period} onChange={(e) => setPeriod(e.target.value)}>
            {periodOptions([...new Set([...ctx.years, r.year])].sort()).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select></label>
        <Button size="sm" disabled={period === `${r.year}-Q${r.quarter}`} onClick={async () => { const x = await moveResult(r.id, period, note); done(x.ok, x.ok ? x.message ?? "" : x.error); }}>Verplaatsen</Button>
        <Button size="sm" variant="ghost" onClick={async () => { const x = await setResultFocus(r.id, !r.is_focus); done(x.ok, x.ok ? x.message ?? "" : x.error); }}>
          {r.is_focus ? "★ Uit de focus halen" : "☆ Focus van dit kwartaal"}</Button>
        <span className="ml-auto flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setFull(true)}>Alle gegevens</Button>
          <Button size="sm" variant="danger" onClick={async () => { if (!confirm("Resultaat uit het jaarplan halen? (Het wordt gearchiveerd, niet gewist.)")) return; const x = await archiveResult(r.id); done(x.ok, x.ok ? x.message ?? "" : x.error); }}>Verwijderen</Button>
        </span>
      </div>
    </div>
  );
}

/** Compacte resultaatkaart; klikken opent ‘snel bijwerken’, slepen verplaatst naar een ander kwartaal, × haalt uit de planning. */
export function ResultCard({ r, ctx, large, showPart, draggable = true }: { r: ResultRow; ctx: PlanContext; large?: boolean; showPart?: boolean; draggable?: boolean }) {
  const toast = useToast();
  const s = RESULT_STYLE[r.status] ?? RESULT_STYLE["Niet gestart"];
  const part = r.pillar_id ? `p:${r.pillar_id}` : `t:${r.theme_id}`;
  return (
    <div className={cn("group/card relative", draggable && "cursor-grab active:cursor-grabbing")} draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", r.title); startDrag({ id: r.id, part, period: `${r.year}-Q${r.quarter}` }); }}
      onDragEnd={endDrag}>
      <Dialog title={r.title} wide triggerLabel={`${r.title}: ${r.status}`}
        triggerClassName={cn("group block w-full rounded-md border px-2.5 py-2 pr-6 text-left shadow-sm transition-colors hover:border-line-strong focus-visible:outline-2", s.bg, s.border, large ? "text-[15px]" : "text-[13px]")}
        trigger={<>
          <span className={cn("block font-medium leading-snug", r.status === "Vervallen" && "line-through text-subtle")}>
            {r.is_focus && <Star className="mr-1 inline h-3.5 w-3.5 -translate-y-px fill-[var(--own-capacity)] text-[var(--own-capacity)]" aria-label="Focus" />}{r.title}</span>
          <span className="mt-1 flex items-center justify-between gap-2">
            <ResultStatus status={r.status} short />
            <span className="truncate text-[11px] text-muted">{showPart ? (r.pillar_number ? `Pijler ${r.pillar_number}` : r.theme_name) : r.owner_name ?? ""}</span>
          </span>
        </>}>
        <QuickUpdate r={r} ctx={ctx} />
      </Dialog>
      <button type="button" aria-label={`${r.title} uit de planning halen`} title="Uit de planning halen"
        className="no-print absolute right-1 top-1 rounded p-0.5 text-subtle opacity-0 hover:bg-surface hover:text-bad focus:opacity-100 group-hover/card:opacity-100"
        onClick={async () => { if (!window.confirm(`‘${r.title}’ uit de planning halen?`)) return; const x = await archiveResult(r.id); toast(x.ok ? "ok" : "error", x.ok ? x.message ?? "" : x.error); if (x.ok) refreshData(); }}>
        <X className="h-3.5 w-3.5" aria-hidden /></button>
    </div>
  );
}
