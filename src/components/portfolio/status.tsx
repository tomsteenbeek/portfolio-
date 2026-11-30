import { HEALTH_LABEL } from "@/lib/domain";
import { fmtDate } from "@/lib/format";
import { cn } from "@/components/ui/cn";

const HEALTH_STYLE: Record<string, { dot: string; text: string; bg: string }> = {
  groen: { dot: "bg-ok", text: "text-ok", bg: "bg-ok-bg" },
  oranje: { dot: "bg-[var(--own-capacity)]", text: "text-warn", bg: "bg-warn-bg" },
  rood: { dot: "bg-bad", text: "text-bad", bg: "bg-bad-bg" },
  grijs: { dot: "bg-[var(--border-strong)]", text: "text-muted", bg: "bg-surface-muted" },
};

/** RAG-gezondheid: altijd stip + woord (nooit alleen kleur). */
export function Health({ value, short, updated }: { value: string | null | undefined; short?: boolean; updated?: string | null }) {
  const v = value && HEALTH_STYLE[value] ? value : "grijs";
  const s = HEALTH_STYLE[v];
  const label = short ? ({ groen: "Op koers", oranje: "Aandacht", rood: "Bijsturen", grijs: "Niet beoordeeld" } as Record<string, string>)[v] : HEALTH_LABEL[v];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium", s.text)}
      title={`${HEALTH_LABEL[v]}${updated ? ` · bijgewerkt ${fmtDate(updated)}` : ""}`}>
      <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", s.dot)} />{label}
    </span>
  );
}

const PRIO_STYLE: Record<string, string> = {
  Now: "bg-primary text-white", Next: "bg-primary-soft text-primary", Later: "bg-surface-muted text-muted",
  "On hold": "bg-warn-bg text-warn", Afgerond: "bg-ok-bg text-ok", "Niet uitvoeren": "bg-surface-muted text-subtle line-through",
};
export function Priority({ value }: { value: string | null | undefined }) {
  if (!value) return <span className="text-[12px] text-subtle">Geen prioriteit</span>;
  return <span className={cn("inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold", PRIO_STYLE[value])}>{value}</span>;
}

/** Eerstvolgende mijlpaal: titel + datum; verlopen in rood met woord. */
export function NextMilestone({ m }: { m: { title: string; due_date: string } | null }) {
  if (!m) return <span className="text-[12px] text-subtle">Geen mijlpaal</span>;
  const late = m.due_date < new Date().toISOString().slice(0, 10);
  return (
    <span className="text-[12px]"><span className="text-ink">{m.title}</span>
      <span className={cn("ml-1 whitespace-nowrap", late ? "font-medium text-bad" : "text-muted")}>{fmtDate(m.due_date)}{late ? " · verlopen" : ""}</span></span>
  );
}

/** Periode leesbaar: "1 apr 2026 – 20 nov 2026", "t/m 31 mrt 2026", "vanaf …" of "Nog niet gepland". */
export function period(start: string | null | undefined, end: string | null | undefined) {
  if (start && end) return `${fmtDate(start)} – ${fmtDate(end)}`;
  if (end) return `t/m ${fmtDate(end)}`;
  if (start) return `vanaf ${fmtDate(start)}`;
  return "Nog niet gepland";
}
