"use client";
import { Fragment, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { planMeasurable, setMeasurableOwners } from "@/server/actions/results";
import type { MeasurableRow, PlanContext } from "@/server/queries/results";
import { OwnerSelect } from "@/components/team/owner-select";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";
import { RefChip } from "@/components/strategy/chips";
import { ResultStatus } from "./status";
import { periodOptions } from "./result-form";
import { StepList } from "./steps";

/** Eigenaren van een meetbaar resultaat: chips met verwijderknop en een keuzelijst om iemand toe te voegen. */
function OwnersEditor({ id, owners, ctx, label }: { id: string; owners: string[]; ctx: PlanContext; label: string }) {
  const toast = useToast();
  const [list, setList] = useState(owners);
  const save = async (next: string[]) => {
    const prev = list; setList(next);
    const r = await setMeasurableOwners(id, next);
    if (!r.ok) { setList(prev); toast("error", r.error); }
  };
  return (
    <div className="flex flex-wrap items-center gap-1">
      {list.map((n) => (
        <span key={n} className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[12px]">
          {n}<button type="button" onClick={() => save(list.filter((x) => x !== n))} aria-label={`${n} verwijderen als eigenaar van ${label}`} className="text-subtle hover:text-bad"><X className="h-3 w-3" aria-hidden /></button>
        </span>
      ))}
      <OwnerSelect aria-label={`Eigenaar toevoegen aan ${label}`} team={ctx.team} value="" emptyLabel="+ eigenaar"
        className="h-7 !w-40 border-dashed py-0 text-[12px]" onChange={(e) => { const v = e.target.value; if (v && !list.includes(v)) save([...list, v]); }} />
    </div>
  );
}

function PlanSelect({ m, ctx }: { m: MeasurableRow; ctx: PlanContext }) {
  const toast = useToast();
  const planned = new Set(m.planned.map((p) => `${p.year}-Q${p.quarter}`));
  return (
    <select aria-label={`${m.title} plannen in kwartaal`} value="" className={cn(inputClass, "h-8 !w-36 py-0 text-[12px]")}
      onChange={async (e) => { const v = e.target.value; if (!v) return; const r = await planMeasurable(m.id, v); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData(); }}>
      <option value="">Inplannen in…</option>
      {periodOptions(ctx.years).map((o) => <option key={o.value} value={o.value} disabled={planned.has(o.value)}>{o.label}{planned.has(o.value) ? " (gepland)" : ""}</option>)}
    </select>
  );
}

/** Eén meetbaar resultaat; de tussenresultaten zijn uitklapbaar (standaard ingeklapt). */
function MeasurableItem({ m, ctx }: { m: MeasurableRow; ctx: PlanContext }) {
  const [open, setOpen] = useState(false);
  const done = m.steps.filter((s) => s.status === "Afgerond").length;
  return (
    <Fragment>
      <tr className="border-t border-line align-top">
        <td className="max-w-[26rem] px-4 py-2.5">
          <span className="font-medium">{m.title}</span>
          {m.measure && <span className="block text-[12px] text-muted">Meten: {m.measure}{m.target ? ` → ${m.target}` : ""}</span>}
          {m.objective_code && <span className="block text-[12px] text-subtle">{m.objective_code} {m.objective_title}</span>}
          <button type="button" aria-expanded={open} aria-controls={`steps-${m.id}`} onClick={() => setOpen((x) => !x)}
            className="no-print mt-1 inline-flex items-center gap-1 rounded text-[12px] text-primary hover:underline">
            <ChevronRight className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-90")} aria-hidden />
            {m.steps.length ? <span>{m.steps.length} {m.steps.length === 1 ? "tussenresultaat" : "tussenresultaten"} · <span className="num">{done}</span> afgerond</span> : <span className="text-muted">Tussenresultaten</span>}
          </button>
        </td>
        <td className="px-3 py-2.5"><OwnersEditor id={m.id} owners={m.owner_names} ctx={ctx} label={m.title} /></td>
        <td className="px-3 py-2.5"><span className="flex flex-wrap gap-1">{m.refs.map((r) => <RefChip key={r.code} code={r.code} source={r.source} title={r.title} />)}</span></td>
        <td className="px-3 py-2.5">
          {m.planned.length ? <ul className="space-y-1">{m.planned.map((p) => <li key={p.id} className="flex items-center gap-2 whitespace-nowrap"><span className="num font-medium">Q{p.quarter} {p.year}</span><ResultStatus status={p.status} short /></li>)}</ul>
            : <span className="text-[12px] text-subtle">Nog niet gepland</span>}
        </td>
        <td className="px-3 py-2.5"><PlanSelect m={m} ctx={ctx} /></td>
      </tr>
      {open && <tr id={`steps-${m.id}`}><td colSpan={5} className="px-4 pb-3 pl-8"><StepList goalId={m.id} goalTitle={m.title} steps={m.steps} ctx={ctx} /></td></tr>}
    </Fragment>
  );
}

/** Volledige lijst met meetbare resultaten: eigenaren, bronnen, wanneer gepland, en direct inplannen per kwartaal. */
export function MeasurableList({ items, ctx }: { items: MeasurableRow[]; ctx: PlanContext }) {
  if (!items.length) return <p className="text-[13px] text-muted">Nog geen meetbare resultaten.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full text-[13px]"><caption className="sr-only">Meetbare resultaten</caption>
        <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
          <th className="px-4 py-2 font-medium">Meetbaar resultaat</th><th className="px-3 py-2 font-medium">Eigenaren</th>
          <th className="px-3 py-2 font-medium">Bron</th><th className="px-3 py-2 font-medium">Gepland</th><th className="px-3 py-2 font-medium">Inplannen</th></tr></thead>
        <tbody>{items.map((m) => <MeasurableItem key={m.id} m={m} ctx={ctx} />)}</tbody>
      </table>
    </div>
  );
}

/** In een kwartaalkolom: een meetbaar resultaat kiezen en daar inplannen. */
export function PlanFromMeasurable({ items, period }: { items: MeasurableRow[]; period: string }) {
  const toast = useToast();
  const open = items.filter((m) => !m.planned.some((p) => `${p.year}-Q${p.quarter}` === period));
  if (!open.length) return null;
  return (
    <select aria-label={`Meetbaar resultaat plannen in ${period.replace("-", " ")}`} value="" className={cn(inputClass, "no-print h-8 w-full border-dashed py-0 text-[12px] text-muted")}
      onChange={async (e) => { const v = e.target.value; if (!v) return; const r = await planMeasurable(v, period); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData(); }}>
      <option value="">+ Uit meetbare resultaten…</option>
      {open.map((m) => <option key={m.id} value={m.id}>{m.title}{m.planned.length ? ` (ook ${m.planned.map((p) => `Q${p.quarter}`).join(", ")})` : ""}</option>)}
    </select>
  );
}
