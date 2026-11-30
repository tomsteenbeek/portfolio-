"use client";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input, Select } from "@/components/ui/field";
import { saveCapacity } from "@/server/actions/portfolio";
import { RIT_TYPES, WORK_TYPE_INFO } from "@/lib/domain";

export function CapacityForm({ teams, year }: { teams: { id: string; name: string }[]; year: number }) {
  return (
    <ActionForm action={saveCapacity} success="Raming opgeslagen" className="grid gap-4 md:grid-cols-3">
      {() => (<>
        <Field label="Team" htmlFor="cf-t" required><Select id="cf-t" name="team_id" required placeholder="Kies…" options={teams.map((t) => ({ value: t.id, label: t.name }))} /></Field>
        <Field label="Jaar" htmlFor="cf-y" required><Input id="cf-y" name="year" type="number" min={2025} max={2035} defaultValue={year} required /></Field>
        <Field label="Kwartaal" htmlFor="cf-q" required><Select id="cf-q" name="quarter" defaultValue="1" options={["1", "2", "3", "4"].map((q) => ({ value: q, label: `Q${q}` }))} /></Field>
        <Field label="Soort werk" htmlFor="cf-w" required className="md:col-span-3"><Select id="cf-w" name="work_type" options={RIT_TYPES.map((t) => ({ value: t, label: `${t} – ${WORK_TYPE_INFO[t]}` }))} /></Field>
        <Field label="Beschikbaar (fte)" htmlFor="cf-a" hint="Leeg = onbekend"><Input id="cf-a" name="available_fte" inputMode="decimal" /></Field>
        <Field label="Benodigd (fte)" htmlFor="cf-r" hint="Leeg = onbekend"><Input id="cf-r" name="required_fte" inputMode="decimal" /></Field>
        <Field label="Bron of toelichting" htmlFor="cf-n"><Input id="cf-n" name="source_note" placeholder="bv. raming teamleider" /></Field>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}
