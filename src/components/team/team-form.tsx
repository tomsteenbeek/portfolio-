"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/field";
import { saveTeam } from "@/server/actions/goals";
import type { TeamRow } from "@/server/queries/goals";

export function TeamForm({ t, pillars }: { t: TeamRow; pillars: { number: number; title: string; short_title: string | null }[] }) {
  return (
    <ActionForm action={saveTeam} success="Team opgeslagen" className="space-y-4">
      {(state) => (<>
        <input type="hidden" name="id" value={t.id} />
        <Field label="Naam" htmlFor="tf-name" required error={fieldError(state, "name")}><Input id="tf-name" name="name" required defaultValue={t.name} /></Field>
        <Field label="Omschrijving" htmlFor="tf-desc"><Textarea id="tf-desc" name="description" rows={3} defaultValue={t.description ?? ""} /></Field>
        <fieldset><legend className="mb-1.5 text-sm font-semibold">Werkt vooral aan pijler(s)</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            {pillars.map((p) => <Checkbox key={p.number} name="pillar_numbers" value={p.number} label={`${p.number}. ${p.short_title ?? p.title}`} defaultChecked={t.pillar_numbers.includes(p.number)} />)}
          </div>
        </fieldset>
        <SubmitButton>Opslaan</SubmitButton>
      </>)}
    </ActionForm>
  );
}
