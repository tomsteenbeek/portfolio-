"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { savePillar } from "@/server/actions/pillars";
import { OwnerSelect } from "@/components/team/owner-select";
import type { TeamOption } from "@/server/queries/team";
import { AMBITION_LEVELS, QUARTERS } from "@/lib/domain";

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
        <fieldset className="grid gap-3 rounded-lg border border-line bg-surface-muted/50 p-3 md:col-span-2 md:grid-cols-2">
          <legend className="px-1 text-sm font-semibold">Ambitieniveau: waar staan we nu, waar willen we naartoe (eind 2027)?</legend>
          <Field label="Nu" htmlFor="pl-ln"><Select id="pl-ln" name="level_now" defaultValue={v("level_now")} placeholder="Nog niet bepaald" options={AMBITION_LEVELS.map((l) => ({ value: String(l.level), label: `${l.level} · ${l.label}` }))} /></Field>
          <Field label="Gewenst" htmlFor="pl-lt"><Select id="pl-lt" name="level_target" defaultValue={v("level_target")} placeholder="Nog niet bepaald" options={AMBITION_LEVELS.map((l) => ({ value: String(l.level), label: `${l.level} · ${l.label}` }))} /></Field>
          <Field label="Waar staan we nu?" htmlFor="pl-lnt"><Textarea id="pl-lnt" name="level_now_text" rows={2} defaultValue={v("level_now_text")} /></Field>
          <Field label="Waar willen we naartoe?" htmlFor="pl-ltt"><Textarea id="pl-ltt" name="level_target_text" rows={2} defaultValue={v("level_target_text")} /></Field>
        </fieldset>
        <Field label="Ambitie voor 2027 (samenvatting)" htmlFor="pl-amb" className="md:col-span-2"><Textarea id="pl-amb" name="ambition_year" rows={2} defaultValue={v("ambition_year")} /></Field>
        <fieldset className="grid gap-3 md:col-span-2 md:grid-cols-2">
          <legend className="mb-1 text-sm font-semibold">Ambitie 2027 per kwartaal <span className="font-normal text-muted">(wat is er aan het eind van het kwartaal bereikt?)</span></legend>
          {QUARTERS.map((q, i) => (
            <Field key={q} label={`Q${i + 1} 2027`} htmlFor={`pl-${q}`}><Textarea id={`pl-${q}`} name={`ambition_${q}`} rows={3} defaultValue={v(`ambition_${q}`)} /></Field>
          ))}
        </fieldset>
        <Field label="Meerjarenambitie" htmlFor="pl-ambm" className="md:col-span-2"><Textarea id="pl-ambm" name="ambition_multi_year" defaultValue={v("ambition_multi_year")} /></Field>
        <Field label="Gewenste resultaten (één per regel)" htmlFor="pl-res" className="md:col-span-2"><Textarea id="pl-res" name="results" rows={6} defaultValue={results.join("\n")} /></Field>
        <div><SubmitButton>Opslaan</SubmitButton></div>
      </>)}
    </ActionForm>
  );
}
