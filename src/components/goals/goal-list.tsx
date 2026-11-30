"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { GoalRow, TeamRow } from "@/server/queries/goals";
import { GOAL_KINDS, GOAL_STATUSES, REF_SOURCES } from "@/lib/domain";
import { inputClass } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import { Measurable, RefChip, TeamChip, goalStatusColor } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";

/** Doelstellingen gegroepeerd per pijler, met filters op soort, team, bron en status. */
export function GoalList({ rows, teams, pillars, initial }: {
  rows: GoalRow[]; teams: TeamRow[]; pillars: { number: number; title: string; short_title: string | null }[];
  initial?: { kind?: string; team?: string; source?: string; pillar?: string };
}) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState(initial?.kind ?? "");
  const [team, setTeam] = useState(initial?.team ?? "");
  const [source, setSource] = useState(initial?.source ?? "");
  const [status, setStatus] = useState("");
  const [pillar, setPillar] = useState(initial?.pillar ?? "");
  const shown = useMemo(() => rows.filter((g) =>
    (!kind || g.kind === kind) && (!team || g.team_code === team) && (!status || g.status === status) &&
    (!pillar || String(g.pillar_number ?? "") === pillar) &&
    (!source || g.refs.some((r) => r.source === source)) &&
    (!q || `${g.number} ${g.title} ${g.description ?? ""} ${g.measure ?? ""}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, kind, team, source, status, pillar]);
  const groups = [
    ...pillars.map((p) => ({ key: String(p.number), title: `Pijler ${p.number} · ${p.title}`, n: p.number as number | null, rows: shown.filter((g) => g.pillar_number === p.number) })),
    { key: "0", title: "Teambreed (geen pijler)", n: null, rows: shown.filter((g) => !g.pillar_number) },
  ].filter((x) => x.rows.length);
  const sel = (label: string, value: string, set: (v: string) => void, opts: { v: string; l: string }[]) => (
    <label className="flex flex-col gap-0.5 text-[12px] text-muted">{label}
      <select className={cn(inputClass, "h-8 py-0 text-[13px]")} value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Alle</option>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3 shadow-card">
        <label className="flex flex-col gap-0.5 text-[12px] text-muted">Zoeken
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={cn(inputClass, "h-8 w-56 text-[13px]")} /></label>
        {sel("Soort", kind, setKind, GOAL_KINDS.map((x) => ({ v: x, l: x })))}
        {sel("Pijler", pillar, setPillar, pillars.map((p) => ({ v: String(p.number), l: `${p.number}. ${p.short_title ?? p.title}` })))}
        {sel("Team", team, setTeam, teams.map((t) => ({ v: t.code, l: t.name })))}
        {sel("Bron", source, setSource, REF_SOURCES.map((x) => ({ v: x, l: x })))}
        {sel("Status", status, setStatus, GOAL_STATUSES.map((x) => ({ v: x, l: x })))}
        {(q || kind || team || source || status || pillar) && <Button size="sm" variant="ghost" onClick={() => { setQ(""); setKind(""); setTeam(""); setSource(""); setStatus(""); setPillar(""); }}><X className="h-3.5 w-3.5" aria-hidden />Wis filters</Button>}
        <span className="num ml-auto text-[13px] text-muted" aria-live="polite">{shown.length} van {rows.length}</span>
      </div>
      {groups.length === 0 && <p className="rounded-lg border border-line bg-surface px-4 py-8 text-center text-sm text-muted">Geen doelstellingen gevonden.</p>}
      {groups.map((grp) => (
        <section key={grp.key} className="mb-5 overflow-hidden rounded-lg border border-line bg-surface shadow-card" aria-labelledby={`grp-${grp.key}`}>
          <h2 id={`grp-${grp.key}`} className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-[15px] font-semibold"
            style={{ boxShadow: grp.n ? `inset 4px 0 0 var(--pillar-${grp.n})` : "inset 4px 0 0 var(--nav-people)" }}>
            {grp.title}<span className="num text-[13px] font-normal text-muted">({grp.rows.length})</span>
          </h2>
          <ul className="divide-y divide-line">
            {grp.rows.map((g) => (
              <li key={g.id} className="grid gap-2 px-4 py-3 md:grid-cols-[1fr_15rem_8rem]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: goalStatusColor(g.status) }} aria-hidden />
                    <span className="num text-[12px] text-muted">{g.number}</span>
                    <Link href={`/doelen/detail?id=${g.id}`} className="font-medium hover:text-primary hover:underline">{g.title}</Link>
                    {g.kind === "Team & ontwikkeling" && <span className="rounded bg-[color-mix(in_srgb,var(--nav-people)_12%,transparent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--nav-people)]">Team &amp; ontwikkeling</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
                    {g.topic_code && <Link href={`/onderwerpen/detail?id=${g.topic_id}`} className="num text-primary hover:underline" title={g.topic_title ?? ""}>{g.topic_code}</Link>}
                    {g.refs.map((r) => <RefChip key={r.id} code={r.code} source={r.source} title={r.title} />)}
                    {g.measure ? <span className="truncate">Meten: {g.measure}{g.target ? ` → ${g.target}` : ""}</span> : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                  <TeamChip name={g.team_name} code={g.team_code} icon={g.team_icon} />
                  {g.owner_name && <span className="text-muted"><OwnerLabel name={g.owner_name} /></span>}
                  {(g.can > 0 || g.wants > 0) && <span className="text-muted" title="Medewerkers die kunnen / willen bijdragen">kan {g.can} · wil {g.wants}</span>}
                </div>
                <div className="flex flex-col items-start gap-1 md:items-end">
                  <StatusBadge status={g.status} />
                  <span className="num text-[12px] text-muted">{g.due ?? "Geen termijn"}</span>
                  <Measurable measure={g.measure} target={g.target} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
