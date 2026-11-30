"use client";
import Link from "next/link";
import { cn } from "@/components/ui/cn";
import { HEALTH_LABEL } from "@/lib/domain";
import { fmtDate } from "@/lib/format";

export type TimelineItem = {
  id: string; label: string; href: string; start: string | null; end: string | null; health: string; priority: string | null;
  group: string; groupColor?: string; milestones?: { title: string; date: string; done: boolean }[]; sub?: string;
};

const BAR: Record<string, string> = { groen: "bg-ok/80", oranje: "bg-[var(--own-capacity)]", rood: "bg-bad/85", grijs: "bg-[var(--chart-1)]/55" };

/**
 * Tijdlijn op kwartalen. Balk = start t/m einde; kleur = gezondheid (met legenda en tekst in de tooltip).
 * Items zonder datums staan onderaan per groep als ‘nog niet gepland’ (nooit op een verzonnen positie).
 */
export function Timeline({ items, from, to, groupBy = true, compact }: { items: TimelineItem[]; from: string; to: string; groupBy?: boolean; compact?: boolean }) {
  const t0 = new Date(from).getTime(), t1 = new Date(to).getTime(), span = t1 - t0;
  const pos = (d: string) => Math.min(100, Math.max(0, ((new Date(d).getTime() - t0) / span) * 100));
  const quarters: { label: string; left: number; width: number; year: number }[] = [];
  for (let d = new Date(from); d.getTime() < t1; d = new Date(d.getFullYear(), d.getMonth() + 3, 1)) {
    const next = new Date(d.getFullYear(), d.getMonth() + 3, 1);
    quarters.push({ label: `Q${Math.floor(d.getMonth() / 3) + 1}`, year: d.getFullYear(), left: pos(d.toISOString().slice(0, 10)), width: pos(next.toISOString().slice(0, 10)) - pos(d.toISOString().slice(0, 10)) });
  }
  const years = [...new Set(quarters.map((q) => q.year))];
  const today = new Date().toISOString().slice(0, 10);
  const groups = groupBy ? [...new Set(items.map((i) => i.group))] : [""];
  const inRange = (i: TimelineItem) => i.start && i.end && i.end >= from && i.start <= to;
  const label = compact ? "w-44" : "w-64";
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="flex border-b border-line text-[11px] text-muted">
          <div className={cn("shrink-0", label)} />
          <div className="relative h-9 flex-1">
            {years.length > 1 && years.map((y) => {
              const qs = quarters.filter((q) => q.year === y);
              return <div key={y} className="absolute top-0 h-4 border-l border-line pl-1 font-semibold text-ink" style={{ left: `${qs[0].left}%`, width: `${qs.reduce((a, q) => a + q.width, 0)}%` }}>{y}</div>;
            })}
            {quarters.map((q, i) => <div key={i} className={cn("absolute border-l border-line pl-1", years.length > 1 ? "top-4" : "top-2")} style={{ left: `${q.left}%`, width: `${q.width}%` }}>{q.label}{years.length === 1 ? ` ${q.year}` : ""}</div>)}
          </div>
        </div>
        {groups.map((g) => {
          const list = items.filter((i) => !groupBy || i.group === g);
          const planned = list.filter(inRange);
          const unplanned = list.filter((i) => !i.start || !i.end);
          if (!planned.length && !unplanned.length) return null;
          const color = list[0]?.groupColor;
          return (
            <div key={g || "all"} className="border-b border-line">
              {groupBy && <div className="flex items-center gap-2 bg-surface-muted px-2 py-1.5 text-[12px] font-semibold" style={color ? { boxShadow: `inset 3px 0 0 ${color}` } : undefined}>{g}<span className="num font-normal text-muted">({list.length})</span></div>}
              {planned.map((i) => {
                const l = pos(i.start!), r = pos(i.end!);
                return (
                  <div key={i.id} className="flex items-center hover:bg-surface-muted/60">
                    <div className={cn("shrink-0 truncate px-2 py-1.5 text-[13px]", label)}>
                      <Link href={i.href} className="hover:text-primary hover:underline" title={i.label}>{i.label}</Link>
                      {i.sub && !compact && <span className="block truncate text-[11px] text-muted">{i.sub}</span>}
                    </div>
                    <div className="relative h-8 flex-1">
                      {quarters.map((q, k) => <div key={k} className="absolute inset-y-0 border-l border-line/60" style={{ left: `${q.left}%` }} aria-hidden />)}
                      {today >= from && today <= to && <div className="absolute inset-y-0 w-px bg-bad/60" style={{ left: `${pos(today)}%` }} aria-hidden />}
                      <Link href={i.href} className={cn("absolute top-2 h-4 rounded", BAR[i.health] ?? BAR.grijs, i.priority !== "Now" && "opacity-60")}
                        style={{ left: `${l}%`, width: `${Math.max(0.8, r - l)}%` }}
                        title={`${i.label}: ${fmtDate(i.start)} – ${fmtDate(i.end)} · ${i.priority ?? ""} · ${HEALTH_LABEL[i.health] ?? ""}`} aria-label={`${i.label}, ${fmtDate(i.start)} tot ${fmtDate(i.end)}`} />
                      {(i.milestones ?? []).filter((m) => m.date >= from && m.date <= to).map((m, k) => (
                        <span key={k} className={cn("absolute top-1.5 h-3 w-3 -translate-x-1/2 rotate-45 border border-surface", m.done ? "bg-ok" : "bg-ink")}
                          style={{ left: `${pos(m.date)}%` }} title={`Mijlpaal: ${m.title} (${fmtDate(m.date)})${m.done ? " – behaald" : ""}`} />
                      ))}
                    </div>
                  </div>
                );
              })}
              {unplanned.length > 0 && (
                <details className="px-2 py-1.5 text-[12px] text-muted">
                  <summary className="cursor-pointer">{unplanned.length} nog niet gepland (geen start- of einddatum)</summary>
                  <ul className="mt-1 columns-2 gap-6">{unplanned.map((i) => <li key={i.id}><Link href={i.href} className="hover:underline">{i.label}</Link></li>)}</ul>
                </details>
              )}
            </div>
          );
        })}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          {(["groen", "oranje", "rood", "grijs"] as const).map((h) => <span key={h} className="inline-flex items-center gap-1.5"><span className={cn("h-2.5 w-4 rounded-sm", BAR[h])} aria-hidden />{HEALTH_LABEL[h]}</span>)}
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rotate-45 bg-ink" aria-hidden />Mijlpaal</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-px bg-bad/60" aria-hidden />Vandaag</span>
          <span>Lichter = nog niet actief (Next/Later)</span>
        </div>
      </div>
    </div>
  );
}
