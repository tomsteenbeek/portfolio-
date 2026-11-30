"use client";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import type { MeasurableRow, MoveRow, PlanContext, ResultRow } from "@/server/queries/results";
import { PlanFromMeasurable } from "./measurables";
import { cn } from "@/components/ui/cn";
import { ResultCard } from "./result-card";
import { ResultForm, type Defaults } from "./result-form";
import { StepCard } from "./steps";

export function AddResult({ ctx, defaults, label = "Resultaat" , compact }: { ctx: PlanContext; defaults: Defaults; label?: string; compact?: boolean }) {
  return (
    <Dialog title="Kwartaalresultaat toevoegen" wide triggerLabel={`${label} toevoegen`}
      triggerClassName={cn("no-print inline-flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-line text-[12px] text-muted hover:border-primary hover:text-primary", compact ? "py-1 opacity-0 focus:opacity-100 group-hover/cell:opacity-100" : "py-1.5")}
      trigger={<><Plus className="h-3.5 w-3.5" aria-hidden />{label}</>}>
      <ResultForm ctx={ctx} defaults={defaults} />
    </Dialog>
  );
}

/** Vier kwartaalkolommen met resultaten; doorgeschoven resultaten blijven als spoor in het oorspronkelijke kwartaal zichtbaar. */
export function QuarterGrid({ results, moves = [], year, ctx, part, objectiveId, measurables }: {
  results: ResultRow[]; moves?: MoveRow[]; year: number; ctx: PlanContext; part: string; objectiveId?: string; measurables?: MeasurableRow[];
}) {
  const steps = (measurables ?? []).flatMap((m) => (!objectiveId || m.objective_id === objectiveId ? m.steps : []).map((x) => ({ ...x, goal_title: m.title })));
  const now = new Date(); const cy = now.getFullYear(), cq = Math.floor(now.getMonth() / 3) + 1;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((q) => {
        const list = results.filter((r) => r.year === year && r.quarter === q);
        const ghosts = moves.filter((m) => m.from_year === year && m.from_quarter === q && !list.some((r) => r.id === m.result_id));
        const st = steps.filter((x) => x.year === year && x.quarter === q);
        const current = year === cy && q === cq;
        return (
          <section key={q} aria-label={`Q${q} ${year}`} className={cn("group/cell flex flex-col gap-2 rounded-lg border p-2.5", current ? "border-primary bg-primary-soft/40" : "border-line bg-surface")}>
            <h3 className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wide text-muted">Q{q} {year}{current && <span className="rounded bg-primary px-1.5 text-[10px] text-white">nu</span>}</h3>
            {list.map((r) => <ResultCard key={r.id} r={r} ctx={ctx} />)}
            {ghosts.map((m) => <p key={m.id} className="rounded-md border border-dashed border-line px-2.5 py-1.5 text-[12px] text-subtle" title={m.note ?? undefined}>{m.title} → doorgeschoven naar Q{m.to_quarter} {m.to_year}</p>)}
            {st.map((x) => <StepCard key={x.id} s={x} ctx={ctx} />)}
            {list.length === 0 && ghosts.length === 0 && st.length === 0 && <p className="text-[12px] text-subtle">Geen resultaat gepland</p>}
            <div className="mt-auto space-y-1.5">
              {measurables && <PlanFromMeasurable items={measurables} period={`${year}-Q${q}`} />}
              <AddResult ctx={ctx} defaults={{ part, period: `${year}-Q${q}`, objective_id: objectiveId }} label="Nieuw resultaat" />
            </div>
          </section>
        );
      })}
    </div>
  );
}
