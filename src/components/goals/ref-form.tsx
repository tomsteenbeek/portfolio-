"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { saveRef } from "@/server/actions/goals";
import { REF_SOURCES } from "@/lib/domain";
import type { RefRow } from "@/server/queries/goals";

const KINDS = ["A3-doel", "Speerpunt", "Van-naar", "Werkpakket", "Bevinding", "Thema"];

export function RefForm({ r, pillars }: { r?: RefRow; pillars: { number: number; title: string; short_title: string | null }[] }) {
  const k = r?.id ?? "new";
  return (
    <ActionForm action={saveRef} success="Bron opgeslagen" className="grid gap-4 md:grid-cols-2">
      {(state) => (<>
        {r && <input type="hidden" name="id" value={r.id} />}
        <Field label="Bron" htmlFor={`rf-src-${k}`} required><Select id={`rf-src-${k}`} name="source" defaultValue={r?.source ?? "A3-jaarplan"} options={REF_SOURCES} /></Field>
        <Field label="Soort" htmlFor={`rf-kind-${k}`} required><Select id={`rf-kind-${k}`} name="kind" defaultValue={r?.kind ?? "A3-doel"} options={KINDS} /></Field>
        <Field label="Code" htmlFor={`rf-code-${k}`} required error={fieldError(state, "code")} hint="Kort en uniek, bv. A3-I1 of MI-WP8"><Input id={`rf-code-${k}`} name="code" required defaultValue={r?.code ?? ""} /></Field>
        <Field label="Titel" htmlFor={`rf-title-${k}`} required error={fieldError(state, "title")}><Input id={`rf-title-${k}`} name="title" required defaultValue={r?.title ?? ""} /></Field>
        <Field label="Van (bij van → naar)" htmlFor={`rf-from-${k}`}><Input id={`rf-from-${k}`} name="from_text" defaultValue={r?.from_text ?? ""} /></Field>
        <Field label="Naar" htmlFor={`rf-to-${k}`}><Input id={`rf-to-${k}`} name="to_text" defaultValue={r?.to_text ?? ""} /></Field>
        <Field label="Toelichting" htmlFor={`rf-desc-${k}`} className="md:col-span-2"><Textarea id={`rf-desc-${k}`} name="description" rows={3} defaultValue={r?.description ?? ""} /></Field>
        <fieldset className="md:col-span-2"><legend className="mb-1.5 text-sm font-semibold">Pijlers</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">{pillars.map((p) => <Checkbox key={p.number} name="pillar_numbers" value={p.number} label={`${p.number}. ${p.short_title ?? p.title}`} defaultChecked={r?.pillar_numbers.includes(p.number)} />)}</div>
        </fieldset>
        <div><SubmitButton>{r ? "Opslaan" : "Toevoegen"}</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}
