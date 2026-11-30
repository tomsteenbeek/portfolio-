"use client";
import { useState } from "react";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Select, Textarea, inputClass } from "@/components/ui/field";
import { saveGoal } from "@/server/actions/goals";
import { GOAL_DUE, GOAL_KINDS, GOAL_STATUSES, REF_SOURCES } from "@/lib/domain";
import { OwnerSelect } from "@/components/team/owner-select";
import type { Lookups } from "@/server/queries/topics";
import type { GoalLookups, GoalRow } from "@/server/queries/goals";

/** Doelstelling: wat willen we bereiken, hoe meten we het, en waar komt het vandaan (A3, M&I, medewerkersinput). */
export function GoalForm({ g, lookups, gl, defaults }: { g?: GoalRow | null; lookups: Lookups; gl: GoalLookups; defaults?: { pillar_id?: string; team_id?: string; topic_id?: string; kind?: string } }) {
  const [pillar, setPillar] = useState(g?.pillar_id ?? defaults?.pillar_id ?? "");
  const [refFilter, setRefFilter] = useState("");
  const chosenRefs = new Set(g?.refs.map((r) => r.id) ?? []);
  const chosenTopics = new Set(g?.extra_topics.map((t) => t.id) ?? []);
  const v = (k: keyof GoalRow) => ((g?.[k] ?? "") as string);
  const topicsForPillar = lookups.topics.filter((t) => !pillar || t.pillar_id === pillar);
  const k = g?.id ?? "new";
  return (
    <ActionForm action={saveGoal} success="Doelstelling opgeslagen" className="space-y-5">
      {(state) => (<>
        {g && <input type="hidden" name="id" value={g.id} />}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Doelstelling" htmlFor={`g-title-${k}`} required error={fieldError(state, "title")} className="md:col-span-2" hint="Formuleer als resultaat: wat is er bereikt?">
            <Input id={`g-title-${k}`} name="title" required defaultValue={v("title")} />
          </Field>
          <Field label="Soort" htmlFor={`g-kind-${k}`} required hint="Team & ontwikkeling: o.a. POP-gesprekken, opleiding, zichtbaarheid, teamuitje">
            <Select id={`g-kind-${k}`} name="kind" defaultValue={v("kind") || defaults?.kind || "Strategisch"} options={GOAL_KINDS} />
          </Field>
          <Field label="Status" htmlFor={`g-status-${k}`} required><Select id={`g-status-${k}`} name="status" defaultValue={v("status") || "Concept"} options={GOAL_STATUSES} /></Field>
          <Field label="Pijler" htmlFor={`g-pillar-${k}`}>
            <Select id={`g-pillar-${k}`} name="pillar_id" value={pillar} onChange={(e) => setPillar(e.target.value)} placeholder="Geen (teambreed)"
              options={lookups.pillars.map((p) => ({ value: p.id, label: `${p.number}. ${p.short_title ?? p.title}` }))} />
          </Field>
          <Field label="Hoofdonderwerp" htmlFor={`g-topic-${k}`}>
            <Select id={`g-topic-${k}`} name="topic_id" defaultValue={v("topic_id") || defaults?.topic_id || ""} placeholder="Geen"
              options={topicsForPillar.map((t) => ({ value: t.id, label: `${t.code} ${t.title}` }))} />
          </Field>
          <Field label="Team" htmlFor={`g-team-${k}`}>
            <Select id={`g-team-${k}`} name="team_id" defaultValue={v("team_id") || defaults?.team_id || ""} placeholder="Heel Digitale Informatie" options={gl.teams.map((t) => ({ value: t.id, label: t.name }))} />
          </Field>
          <Field label="Eigenaar" htmlFor={`g-owner-${k}`}><OwnerSelect id={`g-owner-${k}`} name="owner_name" team={lookups.team} defaultValue={v("owner_name")} /></Field>
          <Field label="Omschrijving" htmlFor={`g-desc-${k}`} className="md:col-span-2"><Textarea id={`g-desc-${k}`} name="description" rows={2} defaultValue={v("description")} /></Field>
        </div>

        <fieldset className="grid gap-4 rounded-lg border border-line bg-surface-muted/50 p-4 md:grid-cols-2">
          <legend className="px-1 text-sm font-semibold">Meetbaar maken</legend>
          <Field label="Indicator: hoe meten we het?" htmlFor={`g-measure-${k}`} className="md:col-span-2" hint="Bijv. % medewerkers dat de training heeft afgerond; vastgesteld document (ja/nee); aantal uitgewerkte processen">
            <Input id={`g-measure-${k}`} name="measure" defaultValue={v("measure")} />
          </Field>
          <Field label="Nu (nulmeting)" htmlFor={`g-base-${k}`} hint="Leeg = nog niet gemeten"><Input id={`g-base-${k}`} name="baseline" defaultValue={v("baseline")} /></Field>
          <Field label="Streefwaarde" htmlFor={`g-target-${k}`}><Input id={`g-target-${k}`} name="target" defaultValue={v("target")} /></Field>
          <Field label="Gereed in" htmlFor={`g-due-${k}`}><Select id={`g-due-${k}`} name="due" defaultValue={v("due")} placeholder="Nog niet bepaald" options={GOAL_DUE} /></Field>
          <Field label="KPI" htmlFor={`g-kpi-${k}`} hint="Koppel een KPI zodra die is opgesteld">
            <Select id={`g-kpi-${k}`} name="kpi_id" defaultValue={v("kpi_id")} placeholder="Nog geen KPI" options={gl.kpis.map((x) => ({ value: x.id, label: x.name }))} />
          </Field>
        </fieldset>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Bronnen: A3-jaarplan, M&amp;I-rapport, medewerkersinput</legend>
          <label htmlFor={`g-rf-${k}`} className="sr-only">Bronnen filteren</label>
          <input id={`g-rf-${k}`} className={`${inputClass} mb-2 h-8 max-w-xs text-[13px]`} placeholder="Filter bronnen" value={refFilter} onChange={(e) => setRefFilter(e.target.value)} />
          <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border border-line p-2">
            {gl.refs.length === 0 && <p className="text-[13px] text-muted">Nog geen bronnen geladen (zie A3-jaarplan &amp; M&amp;I).</p>}
            {REF_SOURCES.map((src) => {
              const list = gl.refs.filter((r) => r.source === src && (chosenRefs.has(r.id) || `${r.code} ${r.title}`.toLowerCase().includes(refFilter.toLowerCase())));
              if (!list.length) return null;
              return (
                <div key={src}><div className="text-[12px] font-semibold uppercase text-muted">{src}</div>
                  {list.map((r) => (
                    <label key={r.id} className="flex items-start gap-2 py-0.5 text-sm">
                      <input type="checkbox" name="refs" value={r.id} defaultChecked={chosenRefs.has(r.id)} className="mt-1" />
                      <span><span className="num font-semibold text-muted">{r.code}</span> {r.title} <span className="text-[12px] text-subtle">({r.kind})</span></span>
                    </label>
                  ))}
                </div>
              );
            })}
          </div>
        </fieldset>

        <details className="rounded-md border border-line p-3">
          <summary className="cursor-pointer text-sm font-semibold">Draagt ook bij aan onderwerpen <span className="font-normal text-muted">({chosenTopics.size})</span></summary>
          <div className="mt-2 max-h-56 overflow-y-auto">
            {lookups.topics.map((t) => (
              <label key={t.id} className="flex items-start gap-2 py-0.5 text-sm">
                <input type="checkbox" name="extra_topics" value={t.id} defaultChecked={chosenTopics.has(t.id)} className="mt-1" />
                <span><span className="num text-muted">{t.code}</span> {t.title}</span>
              </label>
            ))}
          </div>
        </details>
        <Field label="Toelichting bron" htmlFor={`g-src-${k}`} hint="Bijv. citaat of paragraaf uit het A3-jaarplan of M&I-rapport"><Textarea id={`g-src-${k}`} name="source_note" rows={2} defaultValue={v("source_note")} /></Field>
        <SubmitButton>{g ? "Opslaan" : "Toevoegen"}</SubmitButton>
      </>)}
    </ActionForm>
  );
}
