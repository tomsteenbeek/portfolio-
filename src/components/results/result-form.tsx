"use client";
import { useState } from "react";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Checkbox, Field, Input, Select, Textarea, inputClass } from "@/components/ui/field";
import { saveResult } from "@/server/actions/results";
import { OwnerSelect } from "@/components/team/owner-select";
import { RESULT_STATUSES, type PlanContext, type ResultRow } from "@/server/queries/results";
import { cn } from "@/components/ui/cn";

export type Defaults = { part?: string; period?: string; objective_id?: string };

export function periodOptions(years: number[]) {
  return years.flatMap((y) => [1, 2, 3, 4].map((q) => ({ value: `${y}-Q${q}`, label: `Q${q} ${y}` })));
}

/** Kwartaalresultaat. Standaard alleen het essentiële; de rest onder ‘Meer details’. */
export function ResultForm({ r, ctx, defaults }: { r?: ResultRow; ctx: PlanContext; defaults?: Defaults }) {
  const k = r?.id ?? "new";
  const [part, setPart] = useState(r ? (r.pillar_id ? `p:${r.pillar_id}` : `t:${r.theme_id}`) : defaults?.part ?? "");
  const objs = ctx.objectives.filter((o) => (part.startsWith("p:") ? o.pillar_id === part.slice(2) : o.theme_id === part.slice(2)));
  const years = [...new Set([...ctx.years, r?.year ?? ctx.activeYear])].sort();
  return (
    <ActionForm action={saveResult} success={r ? "Resultaat opgeslagen" : "Resultaat toegevoegd"} className="space-y-4">
      {(state) => (<>
        {r && <input type="hidden" name="id" value={r.id} />}
        <Field label="Resultaat (wat is er aan het eind van het kwartaal bereikt?)" htmlFor={`rf-t-${k}`} required error={fieldError(state, "title")}
          hint="Formuleer de eindsituatie, bv. ‘AI-beleid vastgesteld en gecommuniceerd’ – niet ‘werken aan AI-beleid’">
          <Input id={`rf-t-${k}`} name="title" required maxLength={200} defaultValue={r?.title ?? ""} />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Pijler of ontwikkelthema" htmlFor={`rf-p-${k}`} required error={fieldError(state, "part")}>
            <select id={`rf-p-${k}`} name="part" required className={cn(inputClass, "h-9")} value={part} onChange={(e) => setPart(e.target.value)}>
              <option value="">Kies…</option>
              <optgroup label="Strategische ontwikkeling">{ctx.pillars.map((p) => <option key={p.id} value={`p:${p.id}`}>{p.number}. {p.short_title ?? p.title}</option>)}</optgroup>
              <optgroup label="Team- en afdelingsontwikkeling">{ctx.themes.map((t) => <option key={t.id} value={`t:${t.id}`}>{t.name}</option>)}</optgroup>
            </select>
          </Field>
          <Field label="Kwartaal" htmlFor={`rf-q-${k}`} required error={fieldError(state, "period")} hint={r ? "Een ander kwartaal kiezen = doorschuiven (wordt vastgelegd)" : undefined}>
            <Select id={`rf-q-${k}`} name="period" required defaultValue={r ? `${r.year}-Q${r.quarter}` : defaults?.period ?? ""} placeholder="Kies…" options={periodOptions(years)} />
          </Field>
          <Field label="Doelstelling" htmlFor={`rf-o-${k}`}>
            <Select id={`rf-o-${k}`} name="objective_id" defaultValue={r?.objective_id ?? defaults?.objective_id ?? ""} placeholder={part ? "Geen specifieke doelstelling" : "Kies eerst een pijler of thema"}
              options={objs.map((o) => ({ value: o.id, label: `${o.code} ${o.title}` }))} />
          </Field>
          <Field label="Verantwoordelijke" htmlFor={`rf-w-${k}`}><OwnerSelect id={`rf-w-${k}`} name="owner_name" team={ctx.team} defaultValue={r?.owner_name} /></Field>
          {r && <Field label="Status" htmlFor={`rf-s-${k}`}><Select id={`rf-s-${k}`} name="status" defaultValue={r.status} options={RESULT_STATUSES} /></Field>}
        </div>
        <details className="rounded-md border border-line p-3" open={!!(r?.description || r?.success_criteria || r?.dependencies || r?.teams.length)}>
          <summary className="cursor-pointer text-sm font-medium">Meer details <span className="font-normal text-muted">(optioneel)</span></summary>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <Field label="Omschrijving gewenst resultaat" htmlFor={`rf-d-${k}`} className="md:col-span-2"><Textarea id={`rf-d-${k}`} name="description" rows={2} defaultValue={r?.description ?? ""} /></Field>
            <Field label="Succescriteria: wanneer is het behaald?" htmlFor={`rf-c-${k}`} className="md:col-span-2"><Textarea id={`rf-c-${k}`} name="success_criteria" rows={2} defaultValue={r?.success_criteria ?? ""} /></Field>
            <Field label="Toelichting voortgang" htmlFor={`rf-n-${k}`}><Textarea id={`rf-n-${k}`} name="progress_note" rows={2} defaultValue={r?.progress_note ?? ""} /></Field>
            <Field label="Afhankelijkheden" htmlFor={`rf-a-${k}`}><Textarea id={`rf-a-${k}`} name="dependencies" rows={2} defaultValue={r?.dependencies ?? ""} /></Field>
            <Field label="Prioriteit" htmlFor={`rf-pr-${k}`}><Select id={`rf-pr-${k}`} name="priority" defaultValue={r?.priority ?? "Normaal"} options={["Normaal", "Hoog"]} /></Field>
            <Field label="Geldt voor" htmlFor={`rf-sc-${k}`}><Select id={`rf-sc-${k}`} name="scope_team_id" defaultValue={r?.scope_team_id ?? ""} placeholder="Hele afdeling Digitale Informatie" options={ctx.teams.map((t) => ({ value: t.id, label: `Team ${t.name}` }))} /></Field>
            <fieldset className="md:col-span-2"><legend className="mb-1.5 text-sm font-medium">Betrokken teams</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5">{ctx.teams.map((t) => <Checkbox key={t.id} name="teams" value={t.id} label={t.name} defaultChecked={r?.teams.some((x) => x.id === t.id)} />)}</div>
            </fieldset>
          </div>
        </details>
        <SubmitButton>{r ? "Opslaan" : "Toevoegen"}</SubmitButton>
      </>)}
    </ActionForm>
  );
}
