"use client";
import Link from "next/link";
import { useState } from "react";
import type { PortfolioRow } from "@/server/queries/portfolio";
import { Timeline } from "@/components/portfolio/timeline";
import { PRIORITIES } from "@/lib/domain";
import { cn } from "@/components/ui/cn";

type Ms = { project_id: string; title: string; due_date: string; status: string };
type Dep = { from_name: string; to_name: string; from_id: string; to_id: string };
const ZOOMS = [
  { key: "kwartaal", label: "Kwartaal" }, { key: "jaar", label: "Jaar" }, { key: "meerjarig", label: "Meerjarig" },
] as const;
const GROUPS = [
  { key: "pijler", label: "Pijler" }, { key: "team", label: "Team" }, { key: "eigenaar", label: "Eigenaar" }, { key: "type", label: "Type werk" },
] as const;

/** Integrale roadmap: alleen projecten en mijlpalen (geen taken). */
export function RoadmapView({ rows, milestones, deps }: { rows: PortfolioRow[]; milestones: Ms[]; deps: Dep[] }) {
  const [zoom, setZoom] = useState<string>("jaar");
  const [group, setGroup] = useState<string>("pijler");
  const [prios, setPrios] = useState<string[]>(["Now", "Next"]);
  const now = new Date();
  const q0 = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
  const range = zoom === "kwartaal"
    ? { from: q0.toISOString().slice(0, 10), to: new Date(q0.getFullYear(), q0.getMonth() + 6, 0).toISOString().slice(0, 10) }
    : zoom === "jaar" ? { from: "2027-01-01", to: "2027-12-31" } : { from: "2026-01-01", to: "2029-12-31" };
  const list = rows.filter((r) => prios.includes(r.priority ?? ""));
  const groupOf = (r: PortfolioRow) => group === "pijler" ? `${r.pillar_number}. ${r.pillar_title}` : group === "team" ? r.team_name ?? "Geen team" :
    group === "eigenaar" ? r.lead_name ?? "Geen eigenaar" : r.work_type ?? "Type nog niet ingedeeld";
  const sorted = [...list].sort((a, b) => groupOf(a).localeCompare(groupOf(b), "nl", { numeric: true }) || (a.start_date ?? "9").localeCompare(b.start_date ?? "9"));
  // gelijktijdig actief per kwartaal (alleen geplande projecten)
  const quarters: { label: string; from: string; to: string }[] = [];
  for (let d = new Date(range.from); d.toISOString().slice(0, 10) < range.to; d = new Date(d.getFullYear(), d.getMonth() + 3, 1)) {
    quarters.push({ label: `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`, from: d.toISOString().slice(0, 10), to: new Date(d.getFullYear(), d.getMonth() + 3, 0).toISOString().slice(0, 10) });
  }
  const concurrent = quarters.map((q) => ({ ...q, n: list.filter((r) => r.start_date && r.end_date && r.start_date <= q.to && r.end_date >= q.from).length,
    ms: milestones.filter((m) => list.some((r) => r.id === m.project_id) && m.due_date >= q.from && m.due_date <= q.to).length }));
  const max = Math.max(1, ...concurrent.map((c) => c.n));
  const seg = (opts: readonly { key: string; label: string }[], val: string, set: (v: string) => void, label: string) => (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-line bg-surface p-0.5 text-[13px]">
      {opts.map((o) => <button key={o.key} type="button" role="radio" aria-checked={val === o.key} onClick={() => set(o.key)}
        className={cn("rounded px-2.5 py-1", val === o.key ? "bg-primary text-white" : "text-muted hover:text-ink")}>{o.label}</button>)}
    </div>
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-3 text-[13px]">
        <span className="text-muted">Tijd</span>{seg(ZOOMS, zoom, setZoom, "Tijdsniveau")}
        <span className="ml-2 text-muted">Groeperen op</span>{seg(GROUPS, group, setGroup, "Groeperen")}
        <fieldset className="ml-auto flex flex-wrap items-center gap-2"><legend className="sr-only">Prioriteiten tonen</legend>
          {PRIORITIES.filter((p) => p !== "Niet uitvoeren").map((p) => (
            <label key={p} className="inline-flex items-center gap-1"><input type="checkbox" className="h-4 w-4" checked={prios.includes(p)}
              onChange={(e) => setPrios((s) => (e.target.checked ? [...s, p] : s.filter((x) => x !== p)))} />{p}</label>))}
        </fieldset>
      </div>
      <section aria-label="Gelijktijdigheid per kwartaal" className="mb-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(concurrent.length, 16)}, minmax(0, 1fr))` }}>
        {concurrent.map((c) => (
          <div key={c.label} className="rounded-md border border-line bg-surface p-2 text-[12px]" title={`${c.n} projecten tegelijk, ${c.ms} mijlpalen`}>
            <div className="text-muted">{c.label}</div>
            <div className="mt-1 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-[var(--chart-1)]" style={{ width: `${(c.n / max) * 100}%` }} /></div>
            <div className="num mt-1"><strong>{c.n}</strong> tegelijk · {c.ms} mijlpalen</div>
          </div>
        ))}
      </section>
      <div className="rounded-lg border border-line bg-surface p-3 shadow-card">
        <Timeline from={range.from} to={range.to}
          items={sorted.map((r) => ({ id: r.id, label: r.name, href: `/projecten/detail?id=${r.id}`, start: r.start_date, end: r.end_date, health: r.health, priority: r.priority,
            group: groupOf(r), groupColor: group === "pijler" ? `var(--pillar-${r.pillar_number})` : undefined, sub: [r.priority, r.lead_name].filter(Boolean).join(" · "),
            milestones: milestones.filter((m) => m.project_id === r.id).map((m) => ({ title: m.title, date: m.due_date, done: m.status === "Behaald" })) }))} />
      </div>
      {deps.length > 0 && (
        <section className="mt-4 rounded-lg border border-line bg-surface p-4 text-[13px]"><h2 className="mb-2 font-semibold">Afhankelijkheden</h2>
          <ul className="space-y-1">{deps.map((x, i) => <li key={i}><Link href={`/projecten/detail?id=${x.from_id}`} className="hover:underline">{x.from_name}</Link> <span className="text-muted">is afhankelijk van</span> <Link href={`/projecten/detail?id=${x.to_id}`} className="hover:underline">{x.to_name}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
