"use client";
import { GOAL_STATUSES } from "@/lib/domain";
import { setGoalStatus, archiveGoal } from "@/server/actions/goals";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { useRouter } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { goalStatusColor } from "@/components/strategy/chips";

export function GoalStatusButtons({ id, status }: { id: string; status: string }) {
  const toast = useToast();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Status">
      {GOAL_STATUSES.map((s) => (
        <button key={s} type="button" aria-pressed={s === status}
          className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]", s === status ? "border-ink font-semibold" : "border-line text-muted hover:border-line-strong")}
          onClick={async () => { if (s === status) return; const r = await setGoalStatus(id, s); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) refreshData(); }}>
          <span className="h-2 w-2 rounded-full" style={{ background: goalStatusColor(s) }} aria-hidden />{s}
        </button>
      ))}
      <button type="button" className="ml-auto text-[12px] text-bad hover:underline"
        onClick={async () => { if (!confirm("Doelstelling archiveren?")) return; const r = await archiveGoal(id); toast(r.ok ? "ok" : "error", r.ok ? r.message ?? "" : r.error); if (r.ok) router.push("/doelen"); }}>
        Archiveren
      </button>
    </div>
  );
}
