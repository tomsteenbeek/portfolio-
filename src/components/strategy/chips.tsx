import Link from "next/link";
import { AMBITION_LEVELS } from "@/lib/domain";
import { iconFor } from "@/components/layout/sidebar";
import { cn } from "@/components/ui/cn";

/** Pijlernummer in de pijlerkleur (label altijd zichtbaar). */
export function PillarChip({ n, link = true, title }: { n: number | null | undefined; link?: boolean; title?: string }) {
  if (!n) return null;
  const chip = (
    <span title={title ?? `Pijler ${n}`} className="num inline-flex h-5 min-w-5 items-center justify-center rounded px-1 text-[11px] font-semibold text-white" style={{ background: `var(--pillar-${n})` }}>{n}</span>
  );
  return link ? <Link href={`/pijlers/detail?nr=${n}`} className="inline-flex">{chip}</Link> : chip;
}

/** Team met icoon in de teamkleur van het menu. */
export function TeamChip({ name, code, icon, link = true }: { name: string | null | undefined; code?: string | null; icon?: string | null; link?: boolean }) {
  if (!name) return <span className="text-[12px] text-subtle">Geen team</span>;
  const Icon = iconFor(icon ?? "Users");
  const chip = (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ background: "color-mix(in srgb, var(--nav-teams) 12%, transparent)", color: "var(--status-blue)" }}>
      <Icon className="h-3.5 w-3.5" aria-hidden style={{ color: "var(--nav-teams)" }} />{name}
    </span>
  );
  return link && code ? <Link href={`/teams/detail?team=${code}`} className="inline-flex hover:underline">{chip}</Link> : chip;
}

const SOURCE_STYLE: Record<string, string> = {
  "A3-jaarplan": "border-[var(--nav-goals)] text-secondary",
  "M&I-rapport": "border-[var(--pillar-4)] text-[var(--pillar-4)]",
  Medewerkersinput: "border-[var(--pillar-5)] text-[var(--status-amber)]",
};
/** Bronverwijzing (A3, M&I, medewerkersinput). */
export function RefChip({ code, source, title }: { code: string; source: string; title?: string }) {
  return (
    <Link href={`/bronnen#${encodeURIComponent(code)}`} title={title ? `${source}: ${title}` : source}
      className={cn("num inline-flex shrink-0 items-center whitespace-nowrap rounded border bg-surface px-1.5 py-0.5 text-[11px] font-semibold hover:underline", SOURCE_STYLE[source] ?? "border-line text-muted")}>
      {code}
    </Link>
  );
}

/** Ambitieniveau van → naar op een schaal 1–5. Onbekend blijft onbekend. */
export function LevelBar({ now, target, compact }: { now: number | null | undefined; target: number | null | undefined; compact?: boolean }) {
  const label = (n: number | null | undefined) => (n ? `${n} · ${AMBITION_LEVELS[n - 1].label}` : "onbekend");
  const aria = `Nu ${label(now)}, gewenst ${label(target)}`;
  return (
    <div role="img" aria-label={aria} title={aria} className={compact ? "w-28" : "w-full"}>
      <div className="flex gap-[2px]">
        {AMBITION_LEVELS.map((l) => {
          const filled = now && l.level <= now;
          const goal = !filled && target && l.level <= target;
          return (
            <span key={l.level} className={cn("relative flex-1 rounded-[3px]", compact ? "h-2" : "h-3")}
              style={{ background: filled ? "var(--nav-strategy)" : goal ? "color-mix(in srgb, var(--nav-goals) 35%, transparent)" : "var(--border)",
                outline: target === l.level ? "2px solid var(--nav-goals)" : undefined, outlineOffset: 1 }} />
          );
        })}
      </div>
      {!compact && (
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>Nu: <strong className="text-ink">{label(now)}</strong></span>
          <span>Gewenst: <strong className="text-ink">{label(target)}</strong></span>
        </div>
      )}
    </div>
  );
}

export function LevelLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
      <li className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm bg-[var(--nav-strategy)]" aria-hidden />Huidig niveau</li>
      <li className="inline-flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm" style={{ background: "color-mix(in srgb, var(--nav-goals) 35%, transparent)", outline: "2px solid var(--nav-goals)" }} aria-hidden />Gewenst niveau</li>
      {AMBITION_LEVELS.map((l) => <li key={l.level} title={l.text}><strong className="text-ink">{l.level}</strong> {l.label}</li>)}
    </ul>
  );
}

const GOAL_STATUS_COLOR: Record<string, string> = {
  Concept: "var(--own-open)", Vastgesteld: "var(--brand-sky)", "Op koers": "var(--nav-strategy)", "Aandacht nodig": "var(--own-capacity)",
  Behaald: "var(--nav-goals)", "Niet behaald": "var(--own-none)",
};
export const goalStatusColor = (s: string) => GOAL_STATUS_COLOR[s] ?? "var(--own-open)";

/** Is een doelstelling meetbaar (indicator én streefwaarde ingevuld)? */
export function Measurable({ measure, target }: { measure: string | null; target: string | null }) {
  const ok = !!measure?.trim() && !!target?.trim();
  return ok
    ? <span className="inline-flex items-center rounded bg-ok-bg px-1.5 py-0.5 text-[11px] font-medium text-ok" title="Indicator en streefwaarde zijn ingevuld">Meetbaar</span>
    : <span className="inline-flex items-center rounded bg-warn-bg px-1.5 py-0.5 text-[11px] font-medium text-warn" title="Vul een indicator (hoe meten we) én een streefwaarde in">Nog niet meetbaar</span>;
}
