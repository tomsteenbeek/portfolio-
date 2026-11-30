"use client";
import Link from "next/link";
import { useState } from "react";
import { setContribution } from "@/server/actions/goals";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";
import { inputClass } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";
import { PillarChip } from "@/components/strategy/chips";
import type { GoalRow } from "@/server/queries/goals";

/** Eén medewerker: per doelstelling aanvinken of hij/zij kan en/of wil bijdragen. */
export function MemberGoals({ memberId, goals, mine }: { memberId: string; goals: GoalRow[]; mine: { goal_id: string; can: boolean; wants: boolean; note: string | null }[] }) {
  const toast = useToast();
  const [state, setState] = useState(() => Object.fromEntries(mine.map((x) => [x.goal_id, { can: x.can, wants: x.wants }])) as Record<string, { can: boolean; wants: boolean }>);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(mine.length > 0);
  const save = async (gid: string, next: { can: boolean; wants: boolean }) => {
    setState((s) => ({ ...s, [gid]: next }));
    const r = await setContribution(memberId, gid, next.can, next.wants);
    if (!r.ok) { toast("error", r.error); refreshData(); }
  };
  const list = goals.filter((g) => (!only || state[g.id]?.can || state[g.id]?.wants) && (!q || `${g.number} ${g.title}`.toLowerCase().includes(q.toLowerCase())));
  const notes = Object.fromEntries(mine.map((x) => [x.goal_id, x.note]));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 px-5 pb-3 text-[13px]">
        <input type="search" aria-label="Doelstellingen zoeken" placeholder="Zoek doelstelling…" className={cn(inputClass, "h-8 w-60 text-[13px]")} value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} className="h-4 w-4" />Alleen aangevinkt</label>
        <span className="ml-auto text-muted"><strong className="num text-ink">{Object.values(state).filter((s) => s.can).length}</strong> kan · <strong className="num text-ink">{Object.values(state).filter((s) => s.wants).length}</strong> wil</span>
      </div>
      <table className="w-full text-[13px]"><caption className="sr-only">Bijdragen per doelstelling</caption>
        <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
          <th className="px-5 py-2 font-medium">Doelstelling</th><th className="w-16 px-3 py-2 text-center font-medium">Kan</th><th className="w-16 px-3 py-2 text-center font-medium">Wil</th></tr></thead>
        <tbody>{list.map((g) => {
          const st = state[g.id] ?? { can: false, wants: false };
          return (
            <tr key={g.id} className="border-t border-line">
              <td className="px-5 py-1.5"><span className="mr-2 inline-block align-middle">{g.pillar_number ? <PillarChip n={g.pillar_number} link={false} /> : null}</span>
                <Link href={`/doelen/detail?id=${g.id}`} className="hover:underline"><span className="num text-muted">{g.number}</span> {g.title}</Link>
                {notes[g.id] && <span className="block text-[12px] italic text-muted">{notes[g.id]}</span>}</td>
              <td className="px-3 py-1.5 text-center"><input type="checkbox" className="h-4 w-4 accent-[var(--nav-strategy)]" aria-label={`Kan bijdragen aan ${g.number}`} checked={st.can} onChange={(e) => save(g.id, { ...st, can: e.target.checked })} /></td>
              <td className="px-3 py-1.5 text-center"><input type="checkbox" className="h-4 w-4 accent-[var(--nav-goals)]" aria-label={`Wil bijdragen aan ${g.number}`} checked={st.wants} onChange={(e) => save(g.id, { ...st, wants: e.target.checked })} /></td>
            </tr>
          );
        })}</tbody>
      </table>
      {list.length === 0 && <p className="px-5 py-4 text-sm text-muted">{only ? "Nog niets aangevinkt. Zet ‘Alleen aangevinkt’ uit om alle doelstellingen te zien." : "Geen doelstellingen gevonden."}</p>}
    </div>
  );
}
