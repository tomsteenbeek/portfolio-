"use client";
import { Check, CornerDownRight, Pencil, Plus, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Select, Textarea, inputClass } from "@/components/ui/field";
import { OwnerSelect } from "@/components/team/owner-select";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { cn } from "@/components/ui/cn";
import { STEP_STATUSES } from "@/lib/domain";
import { archiveStep, saveStep, updateStepStatus } from "@/server/actions/results";
import type { PlanContext, StepRow } from "@/server/queries/results";

const STEP_STYLE: Record<string, { dot: string; text: string }> = {
  "Niet gestart": { dot: "bg-[var(--border-strong)]", text: "text-muted" },
  "In uitvoering": { dot: "bg-[var(--chart-1)]", text: "text-primary" },
  Afgerond: { dot: "bg-ok", text: "text-ok" },
};

/** Status van een tussenresultaat: altijd tekst plus vorm (niet alleen kleur). */
export function StepStatus({ status }: { status: string }) {
  const s = STEP_STYLE[status] ?? STEP_STYLE["Niet gestart"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium", s.text)}>
      {status === "Afgerond" ? <Check className="h-3.5 w-3.5" aria-hidden /> : <span aria-hidden className={cn("h-2 w-2 rounded-sm", s.dot)} />}{status}
    </span>
  );
}

export const stepPeriod = (s: Pick<StepRow, "year" | "quarter">) => (s.quarter ? `Q${s.quarter} ${s.year}` : `${s.year}, nog niet gepland`);

/** Formulier: naam, eigenaar, jaar, kwartaal (of nog niet gepland), status en toelichting. */
export function StepForm({ goalId, step, ctx }: { goalId: string; step?: StepRow; ctx: PlanContext }) {
  const k = step?.id ?? `new-${goalId}`;
  const years = [...new Set([...ctx.years, ...(step ? [step.year] : [])])].sort();
  return (
    <ActionForm action={saveStep} success={step ? "Tussenresultaat bijgewerkt" : "Tussenresultaat toegevoegd"} className="space-y-4">
      {(state) => (<>
        <input type="hidden" name="goal_id" value={goalId} />
        {step && <input type="hidden" name="id" value={step.id} />}
        <Field label="Naam van het tussenresultaat" htmlFor={`st-t-${k}`} required error={fieldError(state, "title")} hint="Een concrete oplevering, bijvoorbeeld ‘Concept architectuurplaat besproken in MT’.">
          <Input id={`st-t-${k}`} name="title" required minLength={3} maxLength={200} defaultValue={step?.title ?? ""} /></Field>
        <Field label="Eigenaar" htmlFor={`st-o-${k}`}><OwnerSelect id={`st-o-${k}`} name="owner_name" team={ctx.team} defaultValue={step?.owner_name ?? ""} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Jaar" htmlFor={`st-y-${k}`} required>
            <Select id={`st-y-${k}`} name="year" defaultValue={String(step?.year ?? ctx.activeYear)} options={years.map(String)} /></Field>
          <Field label="Gepland kwartaal" htmlFor={`st-q-${k}`}>
            <Select id={`st-q-${k}`} name="quarter" defaultValue={step?.quarter ? String(step.quarter) : ""} placeholder="Nog niet gepland"
              options={[1, 2, 3, 4].map((q) => ({ value: String(q), label: `Q${q}` }))} /></Field>
          <Field label="Status" htmlFor={`st-s-${k}`}>
            <Select id={`st-s-${k}`} name="status" defaultValue={step?.status ?? "Niet gestart"} options={STEP_STATUSES} /></Field>
        </div>
        <Field label="Toelichting (optioneel)" htmlFor={`st-n-${k}`}><Textarea id={`st-n-${k}`} name="note" rows={2} maxLength={2000} defaultValue={step?.note ?? ""} /></Field>
        <p className="text-[12px] text-muted">Het afronden van alle tussenresultaten betekent niet automatisch dat het meetbare resultaat is behaald; dat stel je zelf vast.</p>
        <SubmitButton>{step ? "Opslaan" : "Toevoegen"}</SubmitButton>
      </>)}
    </ActionForm>
  );
}

export function AddStep({ goalId, goalTitle, ctx, className }: { goalId: string; goalTitle: string; ctx: PlanContext; className?: string }) {
  return (
    <Dialog title="Tussenresultaat toevoegen" description={goalTitle} triggerLabel={`Tussenresultaat toevoegen aan ${goalTitle}`}
      triggerClassName={className ?? "no-print inline-flex items-center gap-1 text-[12px] text-primary hover:underline"}
      trigger={<><Plus className="h-3.5 w-3.5" aria-hidden />Tussenresultaat</>}>
      <StepForm goalId={goalId} ctx={ctx} />
    </Dialog>
  );
}

/** Uitgeklapte lijst met tussenresultaten onder een meetbaar resultaat: status direct wijzigen, bewerken en verwijderen. */
export function StepList({ goalId, goalTitle, steps, ctx }: { goalId: string; goalTitle: string; steps: StepRow[]; ctx: PlanContext }) {
  const toast = useToast();
  return (
    <div className="rounded-md border border-line bg-surface-muted/50 p-2">
      {steps.length === 0 ? <p className="px-1 py-1 text-[12px] text-muted">Nog geen tussenresultaten. Voeg ze toe om het resultaat over kwartalen te spreiden of eigenaarschap te verdelen.</p> : (
        <ul className="divide-y divide-line">
          {steps.map((s) => (
            <li key={s.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-1 py-1.5 text-[13px]">
              <span className="min-w-0 flex-1 basis-60">
                <span className={cn("font-medium", s.status === "Afgerond" && "text-muted")}><CornerDownRight className="mr-1 inline h-3.5 w-3.5 text-subtle" aria-hidden />{s.title}</span>
                {s.note && <span className="block pl-5 text-[12px] text-muted">{s.note}</span>}
              </span>
              <span className="w-36 text-[12px] text-muted">{s.owner_name ?? "Geen eigenaar"}</span>
              <span className="num w-32 text-[12px]">{stepPeriod(s)}</span>
              <select aria-label={`Status van ${s.title}`} value={s.status} className={cn(inputClass, "h-7 !w-32 py-0 text-[12px]")}
                onChange={async (e) => { const r = await updateStepStatus(s.id, e.target.value); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); refreshData(); }}>
                {STEP_STATUSES.map((x) => <option key={x}>{x}</option>)}
              </select>
              <span className="no-print flex items-center gap-1">
                <Dialog title="Tussenresultaat bewerken" description={goalTitle} triggerLabel={`${s.title} bewerken`}
                  triggerClassName="rounded p-1 text-muted hover:bg-surface hover:text-ink" trigger={<Pencil className="h-3.5 w-3.5" aria-hidden />}>
                  <StepForm goalId={goalId} step={s} ctx={ctx} />
                </Dialog>
                <button type="button" aria-label={`${s.title} verwijderen`} className="rounded p-1 text-muted hover:bg-surface hover:text-bad"
                  onClick={async () => { if (!window.confirm(`Tussenresultaat ‘${s.title}’ verwijderen?`)) return; const r = await archiveStep(s.id); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData(); }}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="px-1 pt-1.5"><AddStep goalId={goalId} goalTitle={goalTitle} ctx={ctx} /></div>
    </div>
  );
}

/** Tussenresultaat in een kwartaalkolom: kleiner dan een kwartaalresultaat, met verwijzing naar het bovenliggende resultaat. Klik = bewerken. */
export function StepCard({ s, ctx, large }: { s: StepRow; ctx: PlanContext; large?: boolean }) {
  return (
    <Dialog title="Tussenresultaat bewerken" description={s.goal_title} triggerLabel={`Tussenresultaat ${s.title} bewerken`}
      triggerClassName={cn("block w-full rounded-md border border-dashed border-line bg-surface px-2.5 py-1.5 text-left hover:border-line-strong", large ? "text-[14px]" : "text-[12px]")}
      trigger={<>
        <span className="flex items-start gap-1"><CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden />
          <span className={cn("font-medium leading-snug", s.status === "Afgerond" && "text-muted")}>{s.title}</span></span>
        <span className="mt-0.5 block truncate pl-[18px] text-[11px] text-subtle" title={s.goal_title}>Tussenresultaat van: {s.goal_title}</span>
        <span className="mt-1 flex items-center justify-between gap-2 pl-[18px] text-[11px] text-muted"><span className="truncate">{s.owner_name ?? "Geen eigenaar"}</span><StepStatus status={s.status} /></span>
      </>}>
      <StepForm goalId={s.goal_id} step={s} ctx={ctx} />
    </Dialog>
  );
}
