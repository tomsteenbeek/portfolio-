"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Plus, type LucideIcon } from "lucide-react";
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
 * doelstellingen → resultaten per kwartaal → meetbare resultaten → verdieping (ambitie volgens A3/M&I, eventueel meer).
 */
type Src = { id: string; source: string; kind: string; code: string; title: string; from_text: string | null; to_text: string | null };

export function PartView({ part, ambition, objectives, results, moves, year, ctx, deep, deepLabel, measurables, sources = [], color = "var(--brand-primary)", Icon }: {
  part: string; ambition: string | null; objectives: Obj[]; results: ResultRow[]; moves: MoveRow[]; year: number; ctx: PlanContext; deep?: ReactNode; deepLabel?: string;
  measurables?: MeasurableRow[]; sources?: Src[]; color?: string; Icon?: LucideIcon;
}) {
  const a3 = sources.filter((r) => r.source === "A3-jaarplan");
  const mi = sources.filter((r) => r.source === "M&I-rapport" && r.kind !== "Bevinding");
  const yearRows = results.filter((r) => r.year === year);
  const s = summarize(yearRows);
  return (
    <div className="space-y-6">
      <section aria-labelledby="doelst">
        <div className="mb-2 flex items-baseline justify-between"><h2 id="doelst" className="text-[16px] font-semibold">Doelstellingen</h2><NewObjective part={part} ctx={ctx} /></div>
        {objectives.length === 0 ? <p className="text-[13px] text-muted">Nog geen doelstellingen.</p> : (
          <ul className="grid gap-3 md:grid-cols-2">
            {objectives.map((o) => {
              const rows = yearRows.filter((r) => r.objective_id === o.id);
              const os = summarize(rows);
              const ms = (measurables ?? []).filter((m) => m.objective_id === o.id);
              const planned = ms.filter((m) => m.planned.some((p) => p.year === year)).length;
              return (
                <li key={o.id}><Link href={`/doelstellingen/detail?id=${o.id}`}
                  className="group flex h-full overflow-hidden rounded-lg border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md">
                  <span className="flex w-16 shrink-0 flex-col items-center justify-center gap-1.5 text-white" style={{ background: `linear-gradient(160deg, ${color}, color-mix(in srgb, ${color} 70%, black))` }}>
                    {Icon && <Icon className="h-5 w-5 opacity-80" aria-hidden />}
                    <span className="num text-[15px] font-semibold">{o.code}</span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col p-3.5">
                    <span className="text-[15px] font-semibold leading-snug group-hover:text-primary">{o.title}</span>
                    {o.desired_result && <span className="mt-1 line-clamp-2 text-[13px] text-muted">{o.desired_result}</span>}
                    <span className="mt-auto pt-3">
                      <span className="flex gap-1" aria-label={`Resultaten per kwartaal ${year}`}>
                        {[1, 2, 3, 4].map((q) => {
                          const n = rows.filter((r) => r.quarter === q).length;
                          return <span key={q} className="flex-1 rounded px-1.5 py-0.5 text-center text-[11px]"
                            style={n ? { background: `color-mix(in srgb, ${color} 18%, transparent)`, color: "var(--text-ink)" } : { background: "var(--surface-muted)", color: "var(--text-subtle)" }}>
                            Q{q}{n ? ` · ${n}` : ""}</span>;
                        })}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
                        <span>{o.owner_name ? <OwnerLabel name={o.owner_name} /> : "Eigenaar nog niet bepaald"}</span>
                        <span>{ms.length ? <><span className="num font-medium text-ink">{ms.length}</span> meetbaar · <span className="num font-medium text-ink">{planned}</span> ingepland</> : null}
                          {os.total ? <span className="ml-2"><Achieved achieved={os.achieved} total={os.total} /></span> : null}</span>
                      </span>
                    </span>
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

      <details className="rounded-lg border border-line bg-surface">
        <summary className="cursor-pointer px-5 py-3 font-medium">Verdieping <span className="font-normal text-muted">({deepLabel ?? "ambitie volgens A3-jaarplan en M&I-rapport"})</span></summary>
        <div className="space-y-4 border-t border-line px-5 py-4">
          <div><div className="text-[12px] font-semibold uppercase tracking-wide text-muted">Ambitie</div>
            <p className="text-[15px]">{ambition || <span className="text-subtle">Nog te formuleren (via Bewerken)</span>}</p></div>
          {(a3.length > 0 || mi.length > 0) && (
            <div className="grid gap-4 text-[13px] md:grid-cols-2">
              <div><h3 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-secondary">Volgens het A3-jaarplan 2027</h3>
                {a3.length ? <ul className="space-y-1">{a3.map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />{r.title}</li>)}</ul>
                  : <p className="text-muted">Geen specifiek A3-doel voor dit onderdeel.</p>}</div>
              <div><h3 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--pillar-4)]">Volgens het M&amp;I-rapport</h3>
                {mi.length ? <ul className="space-y-1">{mi.map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} />
                  <span>{r.kind === "Van-naar" ? <><strong className="font-medium">{r.title}:</strong> {r.from_text} → <strong className="font-medium">{r.to_text}</strong></> : r.title}</span></li>)}</ul>
                  : <p className="text-muted">Geen specifiek M&amp;I-thema of werkpakket voor dit onderdeel.</p>}</div>
            </div>
          )}
          {deep && <div className="border-t border-line pt-4">{deep}</div>}
        </div>
      </details>
    </div>
  );
}
