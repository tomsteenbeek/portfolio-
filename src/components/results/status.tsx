import { Check } from "lucide-react";
import { cn } from "@/components/ui/cn";

/** Kleur en vorm per status; altijd met tekst (nooit alleen kleur). */
export const RESULT_STYLE: Record<string, { dot: string; text: string; bg: string; border: string }> = {
  "Niet gestart": { dot: "bg-[var(--border-strong)]", text: "text-muted", bg: "bg-surface", border: "border-line" },
  "Op koers": { dot: "bg-[var(--chart-1)]", text: "text-primary", bg: "bg-surface", border: "border-line" },
  "Aandacht vereist": { dot: "bg-[var(--own-capacity)]", text: "text-warn", bg: "bg-warn-bg", border: "border-[var(--own-capacity)]" },
  "Niet op koers": { dot: "bg-bad", text: "text-bad", bg: "bg-bad-bg", border: "border-bad/50" },
  Behaald: { dot: "bg-ok", text: "text-ok", bg: "bg-ok-bg", border: "border-ok/40" },
  Doorgeschoven: { dot: "bg-[var(--nav-people)]", text: "text-muted", bg: "bg-surface-muted", border: "border-dashed border-line" },
  Vervallen: { dot: "bg-[var(--border)]", text: "text-subtle line-through", bg: "bg-surface-muted", border: "border-dashed border-line" },
};

export function ResultStatus({ status, short }: { status: string | null; short?: boolean }) {
  if (!status) return <span className="text-[12px] text-subtle">Geen resultaten</span>;
  const s = RESULT_STYLE[status] ?? RESULT_STYLE["Niet gestart"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium", s.text)}>
      {status === "Behaald" ? <Check className="h-3.5 w-3.5" aria-hidden /> : <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", s.dot)} />}
      {short && status === "Aandacht vereist" ? "Aandacht" : status}
    </span>
  );
}

/** "3 van 5 behaald" in plaats van een percentage. */
export function Achieved({ achieved, total }: { achieved: number; total: number }) {
  if (!total) return <span className="text-[12px] text-subtle">Nog geen resultaten</span>;
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-muted">
      <span className="flex gap-[2px]" aria-hidden>{Array.from({ length: Math.min(total, 12) }, (_, i) => <span key={i} className={cn("h-2.5 w-1.5 rounded-sm", i < achieved ? "bg-ok" : "bg-line")} />)}</span>
      <span><strong className="num text-ink">{achieved}</strong> van <span className="num">{total}</span> behaald</span>
    </span>
  );
}
