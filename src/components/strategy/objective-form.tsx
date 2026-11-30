"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { saveObjective } from "@/server/actions/portfolio";
import { HEALTH, HEALTH_LABEL, OBJECTIVE_DUE } from "@/lib/domain";
import { OwnerSelect } from "@/components/team/owner-select";
import type { TeamOption } from "@/server/queries/team";

type Obj = { id: string; title: string; desired_result: string | null; owner_name: string | null; due: string | null; health: string; health_note: string | null };

export function ObjectiveForm({ o, team }: { o: Obj; team: TeamOption[] }) {
  return (
    <ActionForm action={saveObjective} success="Doelstelling opgeslagen" className="grid gap-4 md:grid-cols-2">
      {(state) => (<>
        <input type="hidden" name="id" value={o.id} />
        <Field label="Doelstelling (als gewenst resultaat)" htmlFor="ob-title" required error={fieldError(state, "title")} className="md:col-span-2">
          <Input id="ob-title" name="title" required defaultValue={o.title} /></Field>
        <Field label="Gewenst resultaat: wanneer is dit bereikt?" htmlFor="ob-res" className="md:col-span-2" hint="Concreet en toetsbaar, zonder verzonnen cijfers">
          <Textarea id="ob-res" name="desired_result" rows={3} defaultValue={o.desired_result ?? ""} /></Field>
        <Field label="Eigenaar" htmlFor="ob-owner"><OwnerSelect id="ob-owner" name="owner_name" team={team} defaultValue={o.owner_name} /></Field>
        <Field label="Beoogde realisatie" htmlFor="ob-due"><Select id="ob-due" name="due" defaultValue={o.due ?? ""} placeholder="Nog niet bepaald" options={OBJECTIVE_DUE} /></Field>
        <Field label="Status" htmlFor="ob-health" required><Select id="ob-health" name="health" defaultValue={o.health} options={HEALTH.map((h) => ({ value: h, label: HEALTH_LABEL[h] }))} /></Field>
        <Field label="Toelichting status" htmlFor="ob-note"><Input id="ob-note" name="health_note" defaultValue={o.health_note ?? ""} /></Field>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}
