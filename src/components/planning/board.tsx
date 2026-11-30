"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GripVertical } from "lucide-react";
import { PLAN_QUARTERS } from "@/lib/domain";
import { planTopic } from "@/server/actions/topics";
import { useToast } from "@/components/ui/toast";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";
import { PillarChip } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";

export type PlanTopic = { id: string; code: string; title: string; pillar_number: number; team_code: string | null; team_name: string | null; owner_name: string | null; planned_quarter: string | null; sort_order: number; goal_count: number };
const COLS = ["", ...PLAN_QUARTERS] as const;
const colLabel = (c: string) => (c ? c.replace("2027-", "") + (c.startsWith("2027") ? " 2027" : "") : "Nog niet ingepland");

/** Planningsbord: onderwerpen per kwartaal schuiven (slepen, of met de keuzelijst op de kaart). */
export function PlanningBoard({ topics, teams, pillars }: { topics: PlanTopic[]; teams: { code: string; name: string }[]; pillars: { number: number; short_title: string | null; title: string }[] }) {
  const toast = useToast();
  const [items, setItems] = useState(topics);
  const [pillar, setPillar] = useState("");
  const [team, setTeam] = useState("");
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const visible = (t: PlanTopic) => (!pillar || String(t.pillar_number) === pillar) && (!team || t.team_code === team) && (!q || `${t.code} ${t.title}`.toLowerCase().includes(q.toLowerCase()));
  const columns = useMemo(() => Object.fromEntries(COLS.map((c) => [c, items.filter((t) => (t.planned_quarter ?? "") === c)
    .sort((a, b) => a.sort_order - b.sort_order || a.pillar_number - b.pillar_number || a.code.localeCompare(b.code, "nl", { numeric: true }))])) as Record<string, PlanTopic[]>, [items]);

  const move = async (id: string, col: string, beforeId?: string) => {
    const t = items.find((x) => x.id === id); if (!t) return;
    const target = columns[col].filter((x) => x.id !== id);
    const idx = beforeId ? target.findIndex((x) => x.id === beforeId) : target.length;
    target.splice(idx < 0 ? target.length : idx, 0, { ...t, planned_quarter: col || null });
    const order = target.map((x) => x.id);
    const prev = items;
    setItems((s) => s.map((x) => x.id === id ? { ...x, planned_quarter: col || null, sort_order: order.indexOf(x.id) } : order.includes(x.id) ? { ...x, sort_order: order.indexOf(x.id) } : x));
    const r = await planTopic(id, col || null, col ? order : undefined);
    if (!r.ok) { setItems(prev); toast("error", r.error); } else if ((t.planned_quarter ?? "") !== col) toast("ok", `${t.code}: ${r.message}`);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3 shadow-card">
        <label className="flex flex-col gap-0.5 text-[12px] text-muted">Zoeken<input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={cn(inputClass, "h-8 w-52 text-[13px]")} /></label>
        <label className="flex flex-col gap-0.5 text-[12px] text-muted">Pijler
          <select value={pillar} onChange={(e) => setPillar(e.target.value)} className={cn(inputClass, "h-8 py-0 text-[13px]")}><option value="">Alle</option>{pillars.map((p) => <option key={p.number} value={p.number}>{p.number}. {p.short_title ?? p.title}</option>)}</select></label>
        <label className="flex flex-col gap-0.5 text-[12px] text-muted">Team
          <select value={team} onChange={(e) => setTeam(e.target.value)} className={cn(inputClass, "h-8 py-0 text-[13px]")}><option value="">Alle</option>{teams.map((t) => <option key={t.code} value={t.code}>{t.name}</option>)}</select></label>
        <p className="ml-auto max-w-sm text-[12px] text-muted">Sleep een kaart naar een ander kwartaal, of kies het kwartaal op de kaart (toetsenbord).</p>
      </div>
      <div className="grid gap-3 overflow-x-auto pb-2" style={{ gridTemplateColumns: `repeat(${COLS.length}, minmax(10.5rem, 1fr))` }}>
        {COLS.map((c) => {
          const list = columns[c].filter(visible);
          return (
            <section key={c || "none"} aria-label={colLabel(c)}
              onDragOver={(e) => { e.preventDefault(); setOver(c); }} onDragLeave={() => setOver((o) => (o === c ? null : o))}
              onDrop={(e) => { e.preventDefault(); setOver(null); if (drag) move(drag, c); setDrag(null); }}
              className={cn("flex max-h-[75vh] flex-col rounded-lg border bg-surface-muted/60", over === c ? "border-primary ring-2 ring-primary/30" : "border-line", !c && "bg-surface-muted")}>
              <h2 className="flex items-center justify-between rounded-t-lg border-b border-line bg-surface px-3 py-2 text-[13px] font-semibold"
                style={{ boxShadow: c ? "inset 0 3px 0 var(--nav-goals)" : "inset 0 3px 0 var(--border-strong)" }}>
                {colLabel(c)}<span className="num rounded-full bg-surface-muted px-2 text-[12px] font-medium text-muted">{list.length}</span>
              </h2>
              <ul className="flex-1 space-y-2 overflow-y-auto p-2">
                {list.map((t) => (
                  <li key={t.id} draggable onDragStart={(e) => { setDrag(t.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => setDrag(null)}
                    onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); setOver(null); if (drag && drag !== t.id) move(drag, c, t.id); setDrag(null); }}
                    className={cn("cursor-grab rounded-md border border-line bg-surface p-2 text-[13px] shadow-sm active:cursor-grabbing", drag === t.id && "opacity-40")}
                    style={{ boxShadow: `inset 3px 0 0 var(--pillar-${t.pillar_number})` }}>
                    <div className="flex items-start gap-1.5">
                      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <Link href={`/onderwerpen/detail?id=${t.id}`} className="font-medium leading-snug hover:text-primary hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                          <PillarChip n={t.pillar_number} link={false} />
                          {t.team_name && <span>{t.team_name}</span>}
                          {t.owner_name && <span><OwnerLabel name={t.owner_name} /></span>}
                          {t.goal_count > 0 && <span className="rounded bg-surface-muted px-1">{t.goal_count} {t.goal_count === 1 ? "doel" : "doelen"}</span>}
                        </div>
                      </div>
                    </div>
                    <label className="mt-1.5 flex items-center gap-1 text-[11px] text-muted"><span className="sr-only">Kwartaal voor {t.code}</span>
                      <select value={t.planned_quarter ?? ""} onChange={(e) => move(t.id, e.target.value)} className={cn(inputClass, "h-7 w-full py-0 text-[12px]")}>
                        {COLS.map((o) => <option key={o || "none"} value={o}>{colLabel(o)}</option>)}
                      </select>
                    </label>
                  </li>
                ))}
                {list.length === 0 && <li className="rounded-md border border-dashed border-line px-2 py-6 text-center text-[12px] text-subtle">Sleep onderwerpen hierheen</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
