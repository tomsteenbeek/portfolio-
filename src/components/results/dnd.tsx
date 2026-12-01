"use client";
import { useState, type ReactNode } from "react";
import { moveResult } from "@/server/actions/results";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { cn } from "@/components/ui/cn";

/** Resultaat dat op dit moment wordt versleept (alleen binnen dezelfde pijler of hetzelfde thema te verplaatsen). */
let dragging: { id: string; part: string; period: string } | null = null;
export const startDrag = (d: typeof dragging) => { dragging = d; };
export const endDrag = () => { dragging = null; };

/**
 * Kwartaalvak waarop een resultaatblokje kan worden neergezet. Toetsenbordalternatief: ‘Doorschuiven naar’ in het
 * venster van het resultaat.
 */
export function QuarterDrop({ period, part, className, children, label, role }: { period: string; part?: string; className?: string; children: ReactNode; label?: string; role?: string }) {
  const toast = useToast();
  const [over, setOver] = useState(false);
  const accepts = () => !!dragging && (!part || dragging.part === part) && dragging.period !== period;
  return (
    <div role={role} aria-label={label} className={cn(className, over && "ring-2 ring-primary ring-offset-1")}
      onDragOver={(e) => { if (!accepts()) return; e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (!over) setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
      onDrop={async (e) => {
        setOver(false);
        if (!accepts()) return;
        e.preventDefault();
        const d = dragging!; endDrag();
        const r = await moveResult(d.id, period);
        toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error);
        if (r.ok) refreshData();
      }}>
      {children}
    </div>
  );
}
