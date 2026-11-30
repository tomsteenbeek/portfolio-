"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { saveHealth, saveMilestone, savePortfolioFields, setFocus, setMilestoneStatus } from "@/server/actions/portfolio";
import { HEALTH, HEALTH_LABEL, PRIORITIES, PRIORITY_INFO, RIT_TYPES, WORK_TYPE_INFO } from "@/lib/domain";
import { OwnerSelect } from "@/components/team/owner-select";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { fmtDate } from "@/lib/format";
import { cn } from "@/components/ui/cn";
import type { PortfolioRow } from "@/server/queries/portfolio";
import type { TeamOption } from "@/server/queries/team";

export function HealthForm({ p, team }: { p: PortfolioRow; team: TeamOption[] }) {
  return (
    <ActionForm action={saveHealth} success="Gezondheid bijgewerkt" className="grid gap-4 md:grid-cols-2">
      {(state) => (<>
        <input type="hidden" name="id" value={p.id} />
        <Field label="Gezondheid" htmlFor="h-h" required className="md:col-span-2">
          <Select id="h-h" name="health" defaultValue={p.health} options={HEALTH.map((h) => ({ value: h, label: HEALTH_LABEL[h] }))} /></Field>
        <Field label="Wat is het probleem?" htmlFor="h-p" error={fieldError(state, "health_problem")} hint="Verplicht bij oranje of rood"><Textarea id="h-p" name="health_problem" rows={2} defaultValue={p.health_problem ?? ""} /></Field>
        <Field label="Wat is de impact?" htmlFor="h-i"><Textarea id="h-i" name="health_impact" rows={2} defaultValue={p.health_impact ?? ""} /></Field>
        <Field label="Welke actie of welk besluit is nodig?" htmlFor="h-a" hint="Verplicht bij oranje of rood"><Textarea id="h-a" name="health_action" rows={2} defaultValue={p.health_action ?? ""} /></Field>
        <div className="grid gap-4">
          <Field label="Wie is verantwoordelijk?" htmlFor="h-o"><OwnerSelect id="h-o" name="health_owner" team={team} defaultValue={p.health_owner} /></Field>
          <Field label="Uiterlijk opgelost of besloten op" htmlFor="h-d"><Input id="h-d" name="health_due" type="date" defaultValue={p.health_due ?? ""} /></Field>
        </div>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}

export function PortfolioFieldsForm({ p, objectives, teams }: { p: PortfolioRow; objectives: { id: string; code: string; title: string }[]; teams: { id: string; name: string }[] }) {
  return (
    <ActionForm action={savePortfolioFields} success="Opgeslagen" className="grid gap-4 md:grid-cols-2">
      {() => (<>
        <input type="hidden" name="id" value={p.id} />
        <Field label="Strategische doelstelling" htmlFor="pf-obj" className="md:col-span-2" hint="De pijler volgt uit de doelstelling">
          <Select id="pf-obj" name="objective_id" defaultValue={p.objective_id ?? ""} placeholder="Nog niet gekoppeld" options={objectives.map((o) => ({ value: o.id, label: `${o.code} ${o.title}` }))} /></Field>
        <Field label="Beoogd resultaat" htmlFor="pf-res" className="md:col-span-2"><Textarea id="pf-res" name="expected_result" rows={2} defaultValue={p.expected_result ?? ""} /></Field>
        <Field label="Prioriteit" htmlFor="pf-pr" required hint={PRIORITY_INFO[p.priority ?? "Later"]}><Select id="pf-pr" name="priority" defaultValue={p.priority ?? "Later"} options={PRIORITIES} /></Field>
        <Field label="Type werk" htmlFor="pf-wt" hint="Run = beheer · Improve = verbeteren · Transform = vernieuwen">
          <Select id="pf-wt" name="work_type" defaultValue={p.work_type ?? ""} placeholder="Nog niet ingedeeld" options={RIT_TYPES.map((t) => ({ value: t, label: `${t} – ${WORK_TYPE_INFO[t]}` }))} /></Field>
        <fieldset className="md:col-span-2"><legend className="mb-1.5 text-sm font-semibold">Bijdragende teams <span className="font-normal text-muted">(naast het verantwoordelijke team)</span></legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">{teams.filter((t) => t.id !== p.team_id).map((t) => <Checkbox key={t.id} name="contributing_teams" value={t.id} label={t.name} defaultChecked={p.contributing_teams.some((c) => c.id === t.id)} />)}</div>
        </fieldset>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}

export function FocusToggle({ p }: { p: PortfolioRow }) {
  const toast = useToast();
  return (
    <Button variant={p.is_focus ? "secondary" : "ghost"} onClick={async () => {
      const r = await setFocus(p.id, !p.is_focus); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData();
    }}>{p.is_focus ? "★ In de huidige focus" : "☆ Toevoegen aan focus"}</Button>
  );
}

type Ms = { id: string; title: string; due_date: string; status: string; achieved_on: string | null; description: string | null };

function MilestoneForm({ projectId, m }: { projectId: string; m?: Ms }) {
  const k = m?.id ?? "new";
  return (
    <ActionForm action={saveMilestone} success="Mijlpaal opgeslagen" className="grid gap-4 md:grid-cols-2">
      {(state) => (<>
        <input type="hidden" name="project_id" value={projectId} />{m && <input type="hidden" name="id" value={m.id} />}
        <Field label="Mijlpaal" htmlFor={`ms-t-${k}`} required error={fieldError(state, "title")} hint="Een resultaat, geen taak (taken staan in Planner)"><Input id={`ms-t-${k}`} name="title" required defaultValue={m?.title ?? ""} /></Field>
        <Field label="Datum" htmlFor={`ms-d-${k}`} required error={fieldError(state, "due_date")}><Input id={`ms-d-${k}`} name="due_date" type="date" required defaultValue={m?.due_date ?? ""} /></Field>
        <Field label="Toelichting" htmlFor={`ms-x-${k}`} className="md:col-span-2"><Input id={`ms-x-${k}`} name="description" defaultValue={m?.description ?? ""} /></Field>
        <div><SubmitButton>{m ? "Opslaan" : "Toevoegen"}</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}

export function Milestones({ projectId, items }: { projectId: string; items: Ms[] }) {
  const toast = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const status = async (id: string, s: "Open" | "Behaald" | "Gemist" | "Verschoven") => {
    const r = await setMilestoneStatus(id, s); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData();
  };
  return (
    <div>
      {items.length === 0 ? <p className="px-5 pb-3 text-sm text-muted">Nog geen mijlpalen. Mijlpalen zijn resultaten op een datum; taken horen in Planner.</p> : (
        <ol className="px-5">
          {items.map((m) => {
            const late = m.status !== "Behaald" && m.due_date < today;
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-3 border-t border-line py-2 first:border-t-0">
                <span aria-hidden className={cn("h-3 w-3 rotate-45", m.status === "Behaald" ? "bg-ok" : late ? "bg-bad" : "bg-ink")} />
                <span className="min-w-0 flex-1"><span className={cn("text-sm", m.status === "Behaald" && "text-muted")}>{m.title}</span>
                  {m.description && <span className="block text-[12px] text-muted">{m.description}</span>}</span>
                <span className={cn("num text-[12px]", late ? "font-medium text-bad" : "text-muted")}>{fmtDate(m.due_date)}{m.status === "Behaald" ? ` · behaald ${fmtDate(m.achieved_on)}` : late ? " · verlopen" : ""}</span>
                <span className="flex gap-1 no-print">
                  {m.status !== "Behaald" ? <Button size="sm" variant="ghost" onClick={() => status(m.id, "Behaald")}>Behaald</Button> : <Button size="sm" variant="ghost" onClick={() => status(m.id, "Open")}>Heropenen</Button>}
                  <Dialog trigger="Wijzigen" triggerSize="sm" triggerVariant="ghost" title="Mijlpaal wijzigen"><MilestoneForm projectId={projectId} m={m} /></Dialog>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <div className="border-t border-line px-5 py-2 no-print"><Dialog trigger="Mijlpaal toevoegen" triggerSize="sm" title="Mijlpaal toevoegen"><MilestoneForm projectId={projectId} /></Dialog></div>
    </div>
  );
}
