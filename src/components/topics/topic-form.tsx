"use client";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { saveTopic } from "@/server/actions/topics";
import type { Lookups } from "@/server/queries/topics";
import { OwnerSelect } from "@/components/team/owner-select";
import { AMBITION_LEVELS, PLAN_QUARTERS } from "@/lib/domain";

type T = { id?: string; title?: string; pillar_id?: string; owner_name?: string | null; description?: string | null; scope?: string | null; intended_result?: string | null; remarks?: string | null;
  team_id?: string | null; level_now?: number | null; level_target?: number | null; level_note?: string | null; planned_quarter?: string | null };

/** Onderwerp als werk in uitvoering: alles behalve titel en pijler mag (nog) leeg zijn. */
export function TopicForm({ topic, lookups, defaultPillar }: { topic?: T; lookups: Lookups; defaultPillar?: string }) {
  const v = (k: keyof T) => String(topic?.[k] ?? "");
  const levelOpts = AMBITION_LEVELS.map((l) => ({ value: String(l.level), label: `${l.level} · ${l.label}` }));
  return (
    <ActionForm action={saveTopic} success="Onderwerp opgeslagen" className="space-y-4">
      {(state) => (
        <>
          {topic?.id && <input type="hidden" name="id" value={topic.id} />}
          <div className="grid gap-4 md:grid-cols-[1fr_260px_280px]">
            <Field label="Titel" htmlFor="title" required error={fieldError(state, "title")}>
              <Input id="title" name="title" required minLength={2} maxLength={300} defaultValue={v("title")} />
            </Field>
            <Field label="Pijler" htmlFor="pillar_id" required>
              <Select id="pillar_id" name="pillar_id" required defaultValue={v("pillar_id") || defaultPillar || ""} placeholder="Kies een pijler"
                options={lookups.pillars.map((p) => ({ value: p.id, label: `${p.number}. ${p.short_title ?? p.title}` }))} />
            </Field>
            <Field label="Eigenaar" htmlFor="owner_name" hint="Teamlid, of geef aan dat er (nog) niemand beschikbaar is" error={fieldError(state, "owner_name")}>
              <OwnerSelect id="owner_name" name="owner_name" team={lookups.team} defaultValue={v("owner_name")} />
            </Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Team" htmlFor="team_id"><Select id="team_id" name="team_id" defaultValue={v("team_id")} placeholder="Nog geen team" options={lookups.teams.map((t) => ({ value: t.id, label: t.name }))} /></Field>
            <Field label="Planning" htmlFor="planned_quarter" hint="In welk kwartaal gaan we ermee aan de slag?"><Select id="planned_quarter" name="planned_quarter" defaultValue={v("planned_quarter")} placeholder="Nog niet ingepland" options={PLAN_QUARTERS} /></Field>
          </div>
          <fieldset className="grid gap-4 rounded-lg border border-line bg-surface-muted/50 p-3 md:grid-cols-[1fr_1fr_2fr]">
            <legend className="px-1 text-sm font-semibold">Ambitieniveau</legend>
            <Field label="Nu" htmlFor="level_now"><Select id="level_now" name="level_now" defaultValue={v("level_now")} placeholder="Nog niet bepaald" options={levelOpts} /></Field>
            <Field label="Gewenst (eind 2027)" htmlFor="level_target"><Select id="level_target" name="level_target" defaultValue={v("level_target")} placeholder="Nog niet bepaald" options={levelOpts} /></Field>
            <Field label="Toelichting" htmlFor="level_note"><Input id="level_note" name="level_note" defaultValue={v("level_note")} /></Field>
          </fieldset>
          <Field label="Omschrijving" htmlFor="description" hint="Waar gaat dit onderwerp over?">
            <Textarea id="description" name="description" rows={3} defaultValue={v("description")} />
          </Field>
          <Field label="Wat valt eronder" htmlFor="scope" hint="Bijvoorbeeld systemen, processen, werkzaamheden of deelonderwerpen.">
            <Textarea id="scope" name="scope" rows={4} defaultValue={v("scope")} />
          </Field>
          <Field label="Doel / beoogd resultaat" htmlFor="intended_result">
            <Textarea id="intended_result" name="intended_result" rows={3} defaultValue={v("intended_result")} />
          </Field>
          <Field label="Aandachtspunten en open vragen" htmlFor="remarks" hint="Wat moet nog worden uitgezocht, aangescherpt of afgestemd?">
            <Textarea id="remarks" name="remarks" rows={3} defaultValue={v("remarks")} />
          </Field>
          <SubmitButton>{topic?.id ? "Opslaan" : "Onderwerp toevoegen"}</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
