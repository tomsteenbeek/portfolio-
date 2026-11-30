"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Star, X } from "lucide-react";
import type { PortfolioRow } from "@/server/queries/portfolio";
import { PRIORITIES, PRIORITY_INFO, RIT_TYPES, HEALTH, HEALTH_LABEL } from "@/lib/domain";
import { setFocus, setPriority } from "@/server/actions/portfolio";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { inputClass } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { fmtDate } from "@/lib/format";
import { Health, NextMilestone, Priority, period } from "@/components/portfolio/status";
import { OwnerLabel } from "@/components/team/owner-select";

export const VIEWS = [
  { key: "tabel", label: "Tabel" }, { key: "bord", label: "Prioriteitenbord" }, { key: "pijler", label: "Per pijler" },
  { key: "team", label: "Per team" }, { key: "aandacht", label: "Aandacht nodig" },
] as const;
type Team = { id: string; code: string; name: string; wip_limit: number | null };
type Init = { view?: string; pillar?: string; team?: string; priority?: string };

/** Centraal portfolio: alle weergaven op dezelfde rijen; filters gelden voor elke weergave. */
export function PortfolioView({ rows, pillars, teams, init }: { rows: PortfolioRow[]; pillars: { number: number; short_title: string | null; title: string }[]; teams: Team[]; init: Init }) {
  const toast = useToast();
  const [items, setItems] = useState(rows);
  const [view, setView] = useState(VIEWS.some((v) => v.key === init.view) ? init.view! : "tabel");
  const [f, setF] = useState({ q: "", pillar: init.pillar ?? "", team: init.team ?? "", owner: "", priority: init.priority ?? "", health: "", period: "", type: "" });
  const [drag, setDrag] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const owners = useMemo(() => [...new Set(rows.map((r) => r.lead_name).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "nl")), [rows]);
  const periods = ["2026", "2027", "2027-Q1", "2027-Q2", "2027-Q3", "2027-Q4", "2028"];
  const inPeriod = (r: PortfolioRow, p: string) => {
    if (!p) return true;
    const [y, q] = p.split("-Q");
    const from = q ? `${y}-${String((Number(q) - 1) * 3 + 1).padStart(2, "0")}-01` : `${y}-01-01`;
    const to = q ? new Date(Number(y), Number(q) * 3, 0).toISOString().slice(0, 10) : `${y}-12-31`;
    return !!r.start_date && !!r.end_date && r.start_date <= to && r.end_date >= from;
  };
  const needsAttention = (r: PortfolioRow) => !["Afgerond", "Niet uitvoeren"].includes(r.priority ?? "") &&
    (r.health === "rood" || r.health === "oranje" || (r.priority === "Now" && ((!!r.end_date && r.end_date < today) || (!!r.next_milestone && r.next_milestone.due_date < today))));
  const shown = items.filter((r) =>
    (!f.q || `${r.number} ${r.name} ${r.expected_result ?? ""} ${r.lead_name ?? ""}`.toLowerCase().includes(f.q.toLowerCase())) &&
    (!f.pillar || String(r.pillar_number) === f.pillar) &&
    (!f.team || r.team_code === f.team || r.contributing_teams.some((t) => t.code === f.team)) &&
    (!f.owner || r.lead_name === f.owner) && (!f.priority || r.priority === f.priority) && (!f.health || r.health === f.health) &&
    (!f.type || (f.type === "-" ? !r.work_type : r.work_type === f.type)) && inPeriod(r, f.period) &&
    (view !== "aandacht" || needsAttention(r)));
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const anyFilter = Object.values(f).some(Boolean);

  const move = async (id: string, priority: string) => {
    const prev = items;
    setItems((s) => s.map((r) => (r.id === id ? { ...r, priority, is_focus: ["Afgerond", "Niet uitvoeren"].includes(priority) ? false : r.is_focus } : r)));
    const res = await setPriority(id, priority);
    if (!res.ok) { setItems(prev); toast("error", res.error); } else toast("ok", res.message ?? "");
  };
  const focus = async (r: PortfolioRow) => {
    const res = await setFocus(r.id, !r.is_focus);
    toast(res.ok ? "ok" : "error", res.ok ? res.message ?? "" : res.error);
    if (res.ok) { setItems((s) => s.map((x) => (x.id === r.id ? { ...x, is_focus: !r.is_focus } : x))); refreshData(); }
  };
  const focusCount = items.filter((r) => r.is_focus).length;

  const sel = (label: string, k: keyof typeof f, opts: { v: string; l: string }[]) => (
    <label className="flex flex-col gap-0.5 text-[12px] text-muted">{label}
      <select className={cn(inputClass, "h-8 py-0 text-[13px]")} value={f[k]} onChange={(e) => set(k, e.target.value)}>
        <option value="">Alle</option>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );

  const table = (list: PortfolioRow[], caption: string) => (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px]"><caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
          <th className="w-8 px-2 py-2"><span className="sr-only">Focus</span></th>
          <th className="px-3 py-2 font-medium">Project / beoogd resultaat</th><th className="px-3 py-2 font-medium">Pijler · doelstelling</th>
          <th className="px-3 py-2 font-medium">Eigenaar · team</th><th className="px-3 py-2 font-medium">Prioriteit</th><th className="px-3 py-2 font-medium">Gezondheid</th>
          <th className="px-3 py-2 font-medium">Periode</th><th className="px-3 py-2 font-medium">Eerstvolgende mijlpaal</th><th className="px-2 py-2"><span className="sr-only">Planner</span></th></tr></thead>
        <tbody>{list.map((r) => (
          <tr key={r.id} className="border-t border-line align-top hover:bg-surface-muted/50">
            <td className="px-2 py-2"><button type="button" onClick={() => focus(r)} aria-pressed={r.is_focus} aria-label={r.is_focus ? `${r.name} uit de focus halen` : `${r.name} toevoegen aan de focus`}
              title={r.is_focus ? "Onderdeel van de huidige focus" : focusCount >= 5 ? "Al 5 focusprojecten" : "Toevoegen aan de huidige focus"} className="p-0.5">
              <Star className={cn("h-4 w-4", r.is_focus ? "fill-[var(--own-capacity)] text-[var(--own-capacity)]" : "text-subtle")} aria-hidden /></button></td>
            <td className="max-w-[22rem] px-3 py-2"><Link href={`/projecten/detail?id=${r.id}`} className="font-medium hover:text-primary hover:underline">{r.name}</Link>
              {(r.expected_result ?? r.description) && <span className="line-clamp-1 block text-[12px] text-muted">{r.expected_result ?? r.description}</span>}</td>
            <td className="px-3 py-2 text-[12px]"><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: `var(--pillar-${r.pillar_number})` }} aria-hidden />Pijler {r.pillar_number}</span>
              {r.objective_code && <span className="block text-muted" title={r.objective_title ?? ""}>{r.objective_code}</span>}</td>
            <td className="px-3 py-2 text-[12px]"><OwnerLabel name={r.lead_name} empty="Geen eigenaar" /><span className="block text-muted">{r.team_name ?? "Geen team"}{r.contributing_teams.length ? ` + ${r.contributing_teams.length}` : ""}</span></td>
            <td className="px-3 py-2"><Priority value={r.priority} />{r.work_type && <span className="mt-0.5 block text-[11px] text-muted">{r.work_type}</span>}</td>
            <td className="px-3 py-2"><Health value={r.health} short updated={r.health_updated_at} /></td>
            <td className="num px-3 py-2 whitespace-nowrap text-[12px] text-muted">{period(r.start_date, r.end_date)}</td>
            <td className="px-3 py-2"><NextMilestone m={r.next_milestone} /></td>
            <td className="px-2 py-2">{r.planner_url && <a href={r.planner_url} target="_blank" rel="noopener noreferrer" className="text-primary" aria-label={`${r.name} openen in Planner`}><ExternalLink className="h-4 w-4" /></a>}</td>
          </tr>))}</tbody>
      </table>
      {list.length === 0 && <p className="px-4 py-6 text-center text-sm text-muted">Geen projecten met deze filters.</p>}
    </div>
  );

  const nowPerTeam = teams.map((t) => ({ ...t, now: items.filter((r) => r.priority === "Now" && r.team_id === t.id).length }));

  return (
    <div>
      <nav aria-label="Weergaven" className="mb-3 flex flex-wrap gap-1 border-b border-line">
        {VIEWS.map((v) => (
          <button key={v.key} type="button" onClick={() => setView(v.key)} aria-current={view === v.key ? "page" : undefined}
            className={cn("-mb-px border-b-2 px-3 py-2 text-sm", view === v.key ? "border-primary font-medium text-primary" : "border-transparent text-muted hover:text-ink")}>
            {v.label}{v.key === "aandacht" && <span className="num ml-1 text-[12px]">({items.filter(needsAttention).length})</span>}
          </button>
        ))}
      </nav>
      <div className="mb-3 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3">
        <label className="flex flex-col gap-0.5 text-[12px] text-muted">Zoeken<input type="search" value={f.q} onChange={(e) => set("q", e.target.value)} className={cn(inputClass, "h-8 w-48 text-[13px]")} /></label>
        {sel("Pijler", "pillar", pillars.map((p) => ({ v: String(p.number), l: `${p.number}. ${p.short_title ?? p.title}` })))}
        {sel("Team", "team", teams.map((t) => ({ v: t.code, l: t.name })))}
        {sel("Eigenaar", "owner", owners.map((o) => ({ v: o, l: o })))}
        {view !== "bord" && sel("Prioriteit", "priority", PRIORITIES.map((p) => ({ v: p, l: p })))}
        {sel("Gezondheid", "health", HEALTH.map((h) => ({ v: h, l: HEALTH_LABEL[h] })))}
        {sel("Periode", "period", periods.map((p) => ({ v: p, l: p })))}
        {sel("Type werk", "type", [...RIT_TYPES.map((t) => ({ v: t, l: t })), { v: "-", l: "Nog niet ingedeeld" }])}
        {anyFilter && <Button size="sm" variant="ghost" onClick={() => setF({ q: "", pillar: "", team: "", owner: "", priority: "", health: "", period: "", type: "" })}><X className="h-3.5 w-3.5" aria-hidden />Wis filters</Button>}
        <span className="num ml-auto text-[13px] text-muted" aria-live="polite">{shown.length} van {items.length} · focus {focusCount}/5</span>
      </div>

      {view === "tabel" && <div className="rounded-lg border border-line bg-surface shadow-card">{table(shown, "Portfolio")}</div>}
      {view === "aandacht" && <div className="rounded-lg border border-line bg-surface shadow-card">{table(shown, "Projecten die aandacht vragen")}
        <p className="border-t border-line px-4 py-2 text-[12px] text-muted">Oranje of rood, of actief met een verlopen einddatum of mijlpaal. Grijs (niet beoordeeld) telt niet mee.</p></div>}

      {view === "pijler" && pillars.map((p) => {
        const list = shown.filter((r) => r.pillar_number === p.number);
        if (!list.length) return null;
        return <section key={p.number} className="mb-4 rounded-lg border border-line bg-surface shadow-card" style={{ borderLeft: `4px solid var(--pillar-${p.number})` }}>
          <h2 className="px-4 py-2.5 font-semibold">{p.number}. {p.title} <span className="num text-[13px] font-normal text-muted">({list.length})</span></h2>{table(list, p.title)}</section>;
      })}

      {view === "team" && [...teams.map((t) => ({ key: t.id, name: t.name, list: shown.filter((r) => r.team_id === t.id), contrib: shown.filter((r) => r.contributing_teams.some((c) => c.id === t.id)) })),
        { key: "geen", name: "Nog geen verantwoordelijk team", list: shown.filter((r) => !r.team_id), contrib: [] as PortfolioRow[] }].map((g) => (g.list.length + g.contrib.length) > 0 && (
        <section key={g.key} className="mb-4 rounded-lg border border-line bg-surface shadow-card">
          <h2 className="px-4 py-2.5 font-semibold">{g.name} <span className="num text-[13px] font-normal text-muted">({g.list.length} verantwoordelijk{g.contrib.length ? `, ${g.contrib.length} bijdragend` : ""})</span></h2>
          {table([...g.list, ...g.contrib.filter((c) => !g.list.includes(c))], g.name)}
        </section>
      ))}

      {view === "bord" && (
        <>
          <div className="mb-3 flex flex-wrap gap-2 text-[12px]">
            {nowPerTeam.filter((t) => t.now > 0).map((t) => {
              const over = t.wip_limit != null && t.now > t.wip_limit;
              return <span key={t.id} className={cn("rounded-full border px-2.5 py-1", over ? "border-bad bg-bad-bg font-medium text-bad" : "border-line text-muted")}>
                {t.name}: {t.now} Now{t.wip_limit != null ? ` / max ${t.wip_limit}` : ""}{over ? " · te veel" : ""}</span>;
            })}
          </div>
          <div className="grid gap-3 overflow-x-auto pb-2" style={{ gridTemplateColumns: `repeat(${PRIORITIES.length}, minmax(10.5rem, 1fr))` }}>
            {PRIORITIES.map((pr) => {
              const list = shown.filter((r) => r.priority === pr);
              return (
                <section key={pr} aria-label={pr} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (drag) move(drag, pr); setDrag(null); }}
                  className="flex max-h-[72vh] flex-col rounded-lg border border-line bg-surface-muted/60">
                  <h2 className="rounded-t-lg border-b border-line bg-surface px-3 py-2 text-[13px] font-semibold" title={PRIORITY_INFO[pr]}>
                    <span className="flex items-center justify-between">{pr}<span className="num rounded-full bg-surface-muted px-2 text-[12px] font-medium text-muted">{list.length}</span></span>
                    <span className="block text-[11px] font-normal text-muted">{PRIORITY_INFO[pr]}</span></h2>
                  <ul className="flex-1 space-y-2 overflow-y-auto p-2">
                    {list.map((r) => (
                      <li key={r.id} draggable onDragStart={() => setDrag(r.id)} onDragEnd={() => setDrag(null)}
                        className={cn("cursor-grab rounded-md border border-line bg-surface p-2 text-[13px] shadow-sm", drag === r.id && "opacity-40")}
                        style={{ boxShadow: `inset 3px 0 0 var(--pillar-${r.pillar_number})` }}>
                        <Link href={`/projecten/detail?id=${r.id}`} className="font-medium leading-snug hover:underline">{r.is_focus && <Star className="mr-1 inline h-3.5 w-3.5 fill-[var(--own-capacity)] text-[var(--own-capacity)]" aria-label="Focus" />}{r.name}</Link>
                        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted"><span className="truncate">{r.team_name ?? "Geen team"}</span><Health value={r.health} short /></div>
                        <label className="mt-1.5 block"><span className="sr-only">Prioriteit voor {r.name}</span>
                          <select value={r.priority ?? ""} onChange={(e) => move(r.id, e.target.value)} className={cn(inputClass, "h-7 w-full py-0 text-[12px]")}>
                            {PRIORITIES.map((o) => <option key={o}>{o}</option>)}</select></label>
                      </li>
                    ))}
                    {list.length === 0 && <li className="rounded-md border border-dashed border-line px-2 py-6 text-center text-[12px] text-subtle">Sleep projecten hierheen</li>}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
