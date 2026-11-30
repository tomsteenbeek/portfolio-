"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ActionForm, SubmitButton, fieldError } from "@/components/ui/action-form";
import { Field, Input, Textarea } from "@/components/ui/field";
import { createObjective } from "@/server/actions/results";
import { OwnerSelect } from "@/components/team/owner-select";
import { OwnerLabel } from "@/components/team/owner-select";
import type { MeasurableRow, MoveRow, PlanContext, ResultRow } from "@/server/queries/results";
import { MeasurableList } from "./measurables";
import { RefChip } from "@/components/strategy/chips";
import { summarize } from "@/server/queries/results";
import { QuarterGrid } from "./quarter-grid";
import { Achieved, ResultStatus } from "./status";

type Obj = PlanContext["objectives"][number] & { health?: string };

function NewObjective({ part, ctx }: { part: string; ctx: PlanContext }) {
  return (
    <Dialog title="Doelstelling toevoegen" triggerClassName="no-print inline-flex items-center gap-1 text-[13px] text-primary hover:underline" trigger={<><Plus className="h-3.5 w-3.5" aria-hidden />Doelstelling</>}>
      <ActionForm action={createObjective} success="Doelstelling toegevoegd" className="space-y-4">
        {(state) => (<>
          <input type="hidden" name="part" value={part} />
          <Field label="Doelstelling (als gewenst resultaat)" htmlFor="no-t" required error={fieldError(state, "title")}><Input id="no-t" name="title" required /></Field>
          <Field label="Gewenst resultaat" htmlFor="no-r"><Textarea id="no-r" name="desired_result" rows={2} /></Field>
          <Field label="Eigenaar" htmlFor="no-o"><OwnerSelect id="no-o" name="owner_name" team={ctx.team} /></Field>
          <SubmitButton>Toevoegen</SubmitButton>
        </>)}
      </ActionForm>
    </Dialog>
  );
}

/**
 * Uniforme opbouw voor een strategische pijler én een ontwikkelthema:
 * ambitie → doelstellingen (3–4) → resultaten per kwartaal (vier kolommen) → optionele verdieping.
 */
type Src = { id: string; source: string; kind: string; code: string; title: string; from_text: string | null; to_text: string | null };

export function PartView({ part, ambition, objectives, results, moves, year, ctx, deep, measurables, sources = [] }: {
  part: string; ambition: string | null; objectives: Obj[]; results: ResultRow[]; moves: MoveRow[]; year: number; ctx: PlanContext; deep?: ReactNode;
  measurables?: MeasurableRow[]; sources?: Src[];
}) {
  const a3 = sources.filter((r) => r.source === "A3-jaarplan");
  const mi = sources.filter((r) => r.source === "M&I-rapport" && r.kind !== "Bevinding");
  const yearRows = results.filter((r) => r.year === year);
  const s = summarize(yearRows);
  return (
    <div className="space-y-5">
      <section aria-label="Ambitie" className="rounded-lg border border-line bg-surface">
        <div className="px-5 py-3">
          <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">Ambitie</div>
          <p className="text-[15px]">{ambition || <span className="text-subtle">Nog te formuleren (via Bewerken)</span>}</p>
        </div>
        {(a3.length > 0 || mi.length > 0) && (
          <div className="grid gap-4 border-t border-line px-5 py-3 text-[13px] md:grid-cols-2">
            <div><h3 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-secondary">Volgens het A3-jaarplan 2027</h3>
              {a3.length ? <ul className="space-y-1">{a3.map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />{r.title}</li>)}</ul>
                : <p className="text-muted">Geen specifiek A3-doel voor dit onderdeel.</p>}</div>
            <div><h3 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--pillar-4)]">Volgens het M&amp;I-rapport</h3>
              {mi.length ? <ul className="space-y-1">{mi.map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />
                <span>{r.kind === "Van-naar" ? <><strong className="font-medium">{r.title}:</strong> {r.from_text} → <strong className="font-medium">{r.to_text}</strong></> : r.title}</span></li>)}</ul>
                : <p className="text-muted">Geen specifiek M&amp;I-thema of werkpakket voor dit onderdeel.</p>}</div>
          </div>
        )}
      </section>

      <section aria-labelledby="doelst">
        <div className="mb-2 flex items-baseline justify-between"><h2 id="doelst" className="text-[16px] font-semibold">Doelstellingen</h2><NewObjective part={part} ctx={ctx} /></div>
        {objectives.length === 0 ? <p className="text-[13px] text-muted">Nog geen doelstellingen.</p> : (
          <ul className="grid gap-2 md:grid-cols-2">
            {objectives.map((o) => {
              const rows = yearRows.filter((r) => r.objective_id === o.id);
              const os = summarize(rows);
              return (
                <li key={o.id}><Link href={`/doelstellingen/detail?id=${o.id}`} className="block h-full rounded-lg border border-line bg-surface p-3 hover:border-line-strong">
                  <span className="font-medium leading-snug"><span className="num mr-1 text-muted">{o.code}</span>{o.title}</span>
                  <span className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
                    <span>{o.owner_name ? <OwnerLabel name={o.owner_name} /> : "Eigenaar nog niet bepaald"}</span>
                    {os.total ? <Achieved achieved={os.achieved} total={os.total} /> : <span>Geen resultaten in {year}</span>}
                  </span>
                </Link></li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="kw">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><h2 id="kw" className="text-[16px] font-semibold">Resultaten per kwartaal {year}</h2>
          <span className="flex items-center gap-3"><Achieved achieved={s.achieved} total={s.total} />{s.attention > 0 && <ResultStatus status="Aandacht vereist" />}</span></div>
        <QuarterGrid results={results} moves={moves} year={year} ctx={ctx} part={part} measurables={measurables} />
      </section>

      {measurables && (
        <section aria-labelledby="meetbaar">
          <div className="mb-2"><h2 id="meetbaar" className="text-[16px] font-semibold">Meetbare resultaten ({measurables.length})</h2>
            <p className="text-[13px] text-muted">Plan een meetbaar resultaat in een kwartaal via de keuzelijst; het verschijnt dan in de kwartaalkolom en hier onder ‘Gepland’.</p></div>
          <MeasurableList items={measurables} ctx={ctx} />
        </section>
      )}

      {deep && (
        <details className="rounded-lg border border-line bg-surface">
          <summary className="cursor-pointer px-5 py-3 font-medium">Verdieping <span className="font-normal text-muted">(gewenste resultaten, onderwerpen, KPI&apos;s)</span></summary>
          <div className="border-t border-line px-5 py-4">{deep}</div>
        </details>
      )}
    </div>
  );
}
