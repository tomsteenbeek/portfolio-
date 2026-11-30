"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Textarea } from "@/components/ui/field";
import { savePillar } from "@/server/actions/pillars";
import { OwnerSelect } from "@/components/team/owner-select";
import type { TeamOption } from "@/server/queries/team";
import { QUARTERS } from "@/lib/domain";

export function PillarForm({ p, results, team = [] }: { p: Record<string, unknown> & { id: string }; results: string[]; team?: TeamOption[] }) {
  const v = (k: string) => (p[k] === null || p[k] === undefined ? "" : String(p[k]));
  return (
    <ActionForm action={savePillar} success="Pijler opgeslagen" className="grid gap-4 md:grid-cols-2">
      {(state) => (<>
        <input type="hidden" name="id" value={p.id} />
        <Field label="Titel" htmlFor="pl-title" required error={fieldError(state, "title")}><Input id="pl-title" name="title" defaultValue={v("title")} required /></Field>
        <Field label="Verantwoordelijke voor de pijler" htmlFor="pl-owner"><OwnerSelect id="pl-owner" name="owner_name" team={team} defaultValue={v("owner_name")} /></Field>
        <Field label="Korte titel" htmlFor="pl-short"><Input id="pl-short" name="short_title" defaultValue={v("short_title")} /></Field>
        <Field label="Strategische doelstelling" htmlFor="pl-obj" required error={fieldError(state, "objective")} className="md:col-span-2"><Textarea id="pl-obj" name="objective" defaultValue={v("objective")} /></Field>
        <Field label="Omschrijving" htmlFor="pl-desc" className="md:col-span-2"><Textarea id="pl-desc" name="description" defaultValue={v("description")} /></Field>
        {/* Ambitieniveau is (voorlopig) uit beeld; bestaande waarden blijven bewaard. */}
        {["level_now", "level_target", "level_now_text", "level_target_text"].map((k) => <input key={k} type="hidden" name={k} value={v(k)} />)}
        <Field label="Strategische ambitie (één of twee zinnen)" htmlFor="pl-amb" className="md:col-span-2"><Textarea id="pl-amb" name="ambition_year" rows={2} defaultValue={v("ambition_year")} /></Field>
        {/* Kwartaalambities zijn vervangen door kwartaalresultaten in het jaarplan; bestaande tekst blijft bewaard. */}
        {QUARTERS.map((q) => <input key={q} type="hidden" name={`ambition_${q}`} value={v(`ambition_${q}`)} />)}
        <Field label="Meerjarenambitie" htmlFor="pl-ambm" className="md:col-span-2"><Textarea id="pl-ambm" name="ambition_multi_year" defaultValue={v("ambition_multi_year")} /></Field>
        <Field label="Gewenste resultaten (één per regel)" htmlFor="pl-res" className="md:col-span-2"><Textarea id="pl-res" name="results" rows={6} defaultValue={results.join("\n")} /></Field>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}
