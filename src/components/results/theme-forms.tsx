"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Textarea } from "@/components/ui/field";
import { saveTeamAmbition, saveTheme } from "@/server/actions/results";

export function ThemeForm({ t }: { t?: { id: string; name: string; ambition: string | null; description: string | null } }) {
  const k = t?.id ?? "new";
  return (
    <ActionForm action={saveTheme} success="Thema opgeslagen" className="space-y-4">
      {(state) => (<>
        {t && <input type="hidden" name="id" value={t.id} />}
        <Field label="Naam" htmlFor={`th-n-${k}`} required error={fieldError(state, "name")}><Input id={`th-n-${k}`} name="name" required defaultValue={t?.name ?? ""} /></Field>
        <Field label="Ambitie (één of twee zinnen)" htmlFor={`th-a-${k}`}><Textarea id={`th-a-${k}`} name="ambition" rows={2} defaultValue={t?.ambition ?? ""} /></Field>
        <Field label="Wat valt eronder" htmlFor={`th-d-${k}`}><Textarea id={`th-d-${k}`} name="description" rows={3} defaultValue={t?.description ?? ""} /></Field>
        <SubmitButton>{t ? "Opslaan" : "Toevoegen"}</SubmitButton>
      </>)}
    </ActionForm>
  );
}

export function TeamAmbitionForm({ value }: { value: string }) {
  return (
    <ActionForm action={saveTeamAmbition} success="Ambitie opgeslagen" className="space-y-4">
      {() => (<>
        <Field label="Ambitie voor team- en afdelingsontwikkeling" htmlFor="ta" hint="Hoe ontwikkelen wij ons als team en afdeling om onze verantwoordelijkheden en ambities waar te maken?">
          <Textarea id="ta" name="ambition" rows={3} defaultValue={value} /></Field>
        <SubmitButton>Opslaan</SubmitButton>
      </>)}
    </ActionForm>
  );
}
