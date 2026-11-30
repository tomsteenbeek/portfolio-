"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import type { MoveRow, PlanContext, ResultRow, StepRow } from "@/server/queries/results";
import { RESULT_STATUSES, summarize } from "@/server/queries/results";
import { addPlanYear } from "@/server/actions/results";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { cn } from "@/components/ui/cn";
import { PrintButton } from "@/components/common/print-button";
import { ResultCard } from "./result-card";
import { AddResult } from "./quarter-grid";
import { Achieved } from "./status";
import { StepCard } from "./steps";
import { STEP_STATUSES } from "@/lib/domain";

type Row = { key: string; part: string; label: string; sub?: string; href: string; color: string; kind: "strat" | "team" };

/** Jaarplan: resultatenmatrix (pijlers en thema's × Q1–Q4) en kwartaaloverzicht, met filters en presentatieweergave. */
export function PlanMatrix({ results, moves, steps = [], ctx, init }: { results: ResultRow[]; moves: MoveRow[]; steps?: StepRow[]; ctx: PlanContext; init: { year: number; view: string; quarter: number } }) {
  const toast = useToast();
  const [view, setView] = useState(init.view === "kwartaal" ? "kwartaal" : "jaar");
  const [quarter, setQuarter] = useState(init.quarter);
  const [present, setPresent] = useState(false);
  const [f, setF] = useState({ direction: "", part: "", team: "", owner: "", status: "" });
  const year = init.year;
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  useEffect(() => {
    const off = () => { if (!document.fullscreenElement) setPresent(false); };
    document.addEventListener("fullscreenchange", off);
    return () => document.removeEventListener("fullscreenchange", off);
  }, []);
  const togglePresent = async () => {
    if (!present) { try { await document.documentElement.requestFullscreen(); } catch {} setPresent(true); }
    else { try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {} setPresent(false); }
  };

  const rows: Row[] = useMemo(() => [
    ...ctx.pillars.map((p) => ({ key: p.id, part: `p:${p.id}`, label: `${p.number}. ${p.short_title ?? p.title}`, href: `/pijlers/detail?nr=${p.number}`, color: `var(--pillar-${p.number})`, kind: "strat" as const })),
    ...ctx.themes.map((t) => ({ key: t.id, part: `t:${t.id}`, label: t.name, href: `/teamontwikkeling/thema?code=${t.code}`, color: "var(--nav-people)", kind: "team" as const })),
  ], [ctx]);
  const owners = useMemo(() => [...new Set([...results.map((r) => r.owner_name), ...steps.map((x) => x.owner_name)].filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "nl")), [results, steps]);
  // Status "step:<status>" filtert op tussenresultaten; een resultaatstatus toont alleen kwartaalresultaten.
  const stepStatus = f.status.startsWith("step:") ? f.status.slice(5) : "";
  const match = (r: ResultRow) => !stepStatus && (!f.team || r.scope_team_id === f.team || r.teams.some((t) => t.id === f.team)) && (!f.owner || r.owner_name === f.owner) && (!f.status || r.status === f.status);
  const matchStep = (x: StepRow) => (!f.status || x.status === stepStatus) && (!f.owner || x.owner_name === f.owner) && (!f.team || x.owner_team_id === f.team);
  const stepCell = (row: Row, q: number) => steps.filter((x) => x.year === year && x.quarter === q && matchStep(x) && (row.part.startsWith("p:") ? x.pillar_id === row.key : x.theme_id === row.key));
  const shownRows = rows.filter((row) => (!f.direction || row.kind === f.direction) && (!f.part || row.part === f.part));
  const inYear = results.filter((r) => r.year === year && match(r));
  const cell = (row: Row, q: number) => inYear.filter((r) => r.quarter === q && (row.part.startsWith("p:") ? r.pillar_id === row.key : r.theme_id === row.key));
  const ghosts = (row: Row, q: number) => (f.status || f.owner || f.team) ? [] : moves.filter((m) => m.from_year === year && m.from_quarter === q && (row.part.startsWith("p:") ? m.pillar_id === row.key : m.theme_id === row.key)
    && !(results.find((r) => r.id === m.result_id && r.year === year && r.quarter === q)));
  const s = summarize(inYear.filter((r) => shownRows.some((row) => r.pillar_id === row.key || r.theme_id === row.key)));
  const anyFilter = Object.values(f).some(Boolean);
  const now = new Date(); const cy = now.getFullYear(), cq = Math.floor(now.getMonth() / 3) + 1;

  const sel = (label: string, k: keyof typeof f, opts: { v: string; l: string }[], all = "Alle") => (
    <label className="flex flex-col gap-0.5 text-[12px] text-muted">{label}
      <select className={cn(inputClass, "h-8 py-0 text-[13px]")} value={f[k]} onChange={(e) => set(k, e.target.value)}>
        <option value="">{all}</option>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
        {k === "status" && <optgroup label="Tussenresultaten">{STEP_STATUSES.map((x) => <option key={x} value={`step:${x}`}>{x}</option>)}</optgroup>}
      </select>
    </label>
  );
  const sectionHeader = (kind: "strat" | "team", cols: number) => (
    <div className="flex items-center gap-2 px-1 pb-1 pt-3 text-[12px] font-semibold uppercase tracking-wider" style={{ gridColumn: `1 / span ${cols}`, color: kind === "strat" ? "var(--brand-primary)" : "var(--nav-people)" }}>
      <span className="h-2 w-2 rounded-full" style={{ background: kind === "strat" ? "var(--brand-primary)" : "var(--nav-people)" }} aria-hidden />
      {kind === "strat" ? "Strategische ontwikkeling" : "Team- en afdelingsontwikkeling"}
    </div>
  );

  return (
    <div className={cn(present && "fixed inset-0 z-50 overflow-auto bg-bg p-6")}>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Weergave" className="inline-flex rounded-md border border-line bg-surface p-0.5 text-[13px]">
          {[["jaar", "Jaaroverzicht"], ["kwartaal", "Kwartaaloverzicht"]].map(([k, l]) => (
            <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => setView(k)} className={cn("rounded px-3 py-1", view === k ? "bg-primary text-white" : "text-muted hover:text-ink")}>{l}</button>
          ))}
        </div>
        <label className="inline-flex items-center gap-1.5 text-[13px] text-muted">Jaar
          <select className={cn(inputClass, "h-8 w-24 py-0 text-[13px]")} value={year} onChange={(e) => { window.location.search = `?jaar=${e.target.value}&weergave=${view}&kwartaal=${e.target.value}-Q${quarter}`; }}>
            {ctx.years.map((y) => <option key={y}>{y}</option>)}
          </select></label>
        {view === "kwartaal" && (
          <div role="radiogroup" aria-label="Kwartaal" className="inline-flex rounded-md border border-line bg-surface p-0.5 text-[13px]">
            {[1, 2, 3, 4].map((q) => <button key={q} type="button" role="radio" aria-checked={quarter === q} onClick={() => setQuarter(q)} className={cn("rounded px-3 py-1", quarter === q ? "bg-primary text-white" : "text-muted hover:text-ink")}>Q{q}</button>)}
          </div>
        )}
        <span className="ml-2"><Achieved achieved={s.achieved} total={s.total} /></span>
        <span className="ml-auto flex items-center gap-2">
          {!present && <Button size="sm" variant="ghost" onClick={async () => { const r = await addPlanYear(Math.max(...ctx.years) + 1); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData(); }}>Jaarplan {Math.max(...ctx.years) + 1} aanmaken</Button>}
          <PrintButton />
          <Button size="sm" onClick={togglePresent}>{present ? <><Minimize2 className="h-4 w-4" aria-hidden />Sluiten</> : <><Maximize2 className="h-4 w-4" aria-hidden />Presenteren</>}</Button>
        </span>
      </div>
      {!present && (
        <div className="no-print mb-4 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3">
          {sel("Ontwikkelrichting", "direction", [{ v: "strat", l: "Strategische ontwikkeling" }, { v: "team", l: "Teamontwikkeling" }], "Beide")}
          {sel("Pijler of thema", "part", rows.map((r) => ({ v: r.part, l: r.label })))}
          {sel("Team", "team", ctx.teams.map((t) => ({ v: t.id, l: t.name })))}
          {sel("Verantwoordelijke", "owner", owners.map((o) => ({ v: o, l: o })))}
          {sel("Status", "status", RESULT_STATUSES.map((x) => ({ v: x, l: x })))}
          {anyFilter && <Button size="sm" variant="ghost" onClick={() => setF({ direction: "", part: "", team: "", owner: "", status: "" })}><X className="h-3.5 w-3.5" aria-hidden />Wis filters</Button>}
        </div>
      )}
      {present && <h1 className="mb-4 text-[28px] font-semibold">Jaarplan {year}{view === "kwartaal" ? ` · Q${quarter}` : ""} – Digitale Informatie</h1>}

      {view === "jaar" ? (
        <div className="overflow-x-auto">
          <div className="grid min-w-[960px] gap-1.5" style={{ gridTemplateColumns: "minmax(11rem, 14rem) repeat(4, minmax(0, 1fr))" }} role="table" aria-label={`Jaarplan ${year}`}>
            <div role="row" className="contents">
              <div role="columnheader" />
              {[1, 2, 3, 4].map((q) => (
                <div key={q} role="columnheader" className={cn("rounded-md px-2 py-1.5 text-center text-[13px] font-semibold", year === cy && q === cq ? "bg-primary text-white" : "bg-surface-muted text-muted")}>Q{q} {year}</div>
              ))}
            </div>
            {(["strat", "team"] as const).map((kind) => {
              const list = shownRows.filter((r) => r.kind === kind);
              if (!list.length) return null;
              return [
                <div key={`h-${kind}`} role="row" className="contents">{sectionHeader(kind, 5)}</div>,
                ...list.map((row) => (
                  <div key={row.key} role="row" className="contents">
                    <div role="rowheader" className={cn("rounded-md border border-line px-3 py-2", kind === "team" ? "bg-[color-mix(in_srgb,var(--nav-people)_6%,var(--surface))]" : "bg-surface")} style={{ boxShadow: `inset 4px 0 0 ${row.color}` }}>
                      <Link href={row.href} className={cn("font-medium leading-snug hover:underline", present ? "text-[16px]" : "text-[13px]")}>{row.label}</Link>
                    </div>
                    {[1, 2, 3, 4].map((q) => {
                      const items = cell(row, q), gh = ghosts(row, q), st = stepCell(row, q);
                      return (
                        <div key={q} role="cell" className={cn("group/cell flex min-h-[3.25rem] flex-col gap-1.5 rounded-md border p-1.5", kind === "team" ? "border-[color-mix(in_srgb,var(--nav-people)_25%,var(--border))] bg-[color-mix(in_srgb,var(--nav-people)_4%,var(--surface))]" : "border-line bg-surface")}>
                          {items.map((r) => <ResultCard key={r.id} r={r} ctx={ctx} large={present} />)}
                          {st.map((x) => <StepCard key={x.id} s={x} ctx={ctx} large={present} />)}
                          {gh.map((m) => <p key={m.id} className="rounded border border-dashed border-line px-2 py-1 text-[11px] text-subtle" title={m.note ?? undefined}>{m.title} → Q{m.to_quarter}{m.to_year !== year ? ` ${m.to_year}` : ""}</p>)}
                          {!present && <AddResult ctx={ctx} defaults={{ part: row.part, period: `${year}-Q${q}` }} label="" compact />}
                        </div>
                      );
                    })}
                  </div>
                )),
              ];
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {(["strat", "team"] as const).map((kind) => {
            const list = shownRows.filter((r) => r.kind === kind);
            if (!list.length) return null;
            return (
              <section key={kind}>
                <div className="grid">{sectionHeader(kind, 1)}</div>
                <div className={cn("grid gap-3", present ? "md:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-4")}>
                  {list.map((row) => {
                    const items = cell(row, quarter), st = stepCell(row, quarter);
                    return (
                      <div key={row.key} className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-3" style={{ boxShadow: `inset 0 3px 0 ${row.color}` }}>
                        <Link href={row.href} className={cn("font-semibold hover:underline", present ? "text-[17px]" : "text-[14px]")}>{row.label}</Link>
                        {items.map((r) => <ResultCard key={r.id} r={r} ctx={ctx} large={present} />)}
                        {st.map((x) => <StepCard key={x.id} s={x} ctx={ctx} large={present} />)}
                        {items.length === 0 && st.length === 0 && <p className="text-[12px] text-subtle">Geen resultaat dit kwartaal</p>}
                        {!present && <div className="mt-auto pt-1"><AddResult ctx={ctx} defaults={{ part: row.part, period: `${year}-Q${quarter}` }} /></div>}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-[12px] text-muted"><span className="mr-1 inline-block rounded border border-dashed border-line px-1">↳</span>Gestippeld = operationeel tussenresultaat (met het bovenliggende meetbare resultaat erbij). Streef naar één tot drie betekenisvolle resultaten per pijler of thema per kwartaal, alleen waar daar aanleiding en capaciteit voor is. Lege kwartalen zijn toegestaan.</p>
    </div>
  );
}
