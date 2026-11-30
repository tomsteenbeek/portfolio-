"use client";
import { useState } from "react";
import { setContribution } from "@/server/actions/goals";
import { useToast } from "@/components/ui/toast";
import { refreshData } from "@/lib/refresh";

type Row = { id: string; name: string; function_title: string | null; team_name: string | null; can: boolean | null; wants: boolean | null; note: string | null };

/** Per medewerker aanvinken: kan bijdragen (kennis/ervaring) en/of wil bijdragen (interesse). */
export function ContributionEditor({ goalId, members }: { goalId: string; members: Row[] }) {
  const toast = useToast();
  const [state, setState] = useState(() => Object.fromEntries(members.map((m) => [m.id, { can: !!m.can, wants: !!m.wants }])));
  const [showAll, setShowAll] = useState(false);
  const save = async (id: string, next: { can: boolean; wants: boolean }) => {
    setState((s) => ({ ...s, [id]: next }));
    const r = await setContribution(id, goalId, next.can, next.wants);
    if (!r.ok) { toast("error", r.error); refreshData(); }
  };
  const involved = members.filter((m) => state[m.id]?.can || state[m.id]?.wants);
  const list = showAll ? members : involved;
  return (
    <div>
      <div className="flex items-center justify-between px-5 pb-2 text-[13px]">
        <span className="text-muted">{involved.length} medewerker(s) betrokken · <strong className="text-ink">{involved.filter((m) => state[m.id].can).length}</strong> kan · <strong className="text-ink">{involved.filter((m) => state[m.id].wants).length}</strong> wil</span>
        <button type="button" className="text-primary hover:underline" onClick={() => setShowAll((x) => !x)}>{showAll ? "Alleen betrokkenen" : "Medewerker toevoegen"}</button>
      </div>
      {list.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog niemand aangegeven. Klik op ‘Medewerker toevoegen’.</p> : (
        <table className="w-full text-[13px]"><caption className="sr-only">Bijdragen van medewerkers</caption>
          <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
            <th className="px-5 py-2 font-medium">Medewerker</th><th className="px-3 py-2 font-medium">Team</th>
            <th className="w-20 px-3 py-2 text-center font-medium">Kan</th><th className="w-20 px-3 py-2 text-center font-medium">Wil</th></tr></thead>
          <tbody>{list.map((m) => {
            const st = state[m.id];
            return (
              <tr key={m.id} className="border-t border-line">
                <td className="px-5 py-1.5"><span className="font-medium">{m.name}</span>{m.function_title && <span className="block text-[12px] text-muted">{m.function_title}</span>}</td>
                <td className="px-3 py-1.5 text-muted">{m.team_name ?? "–"}</td>
                <td className="px-3 py-1.5 text-center"><input type="checkbox" className="h-4 w-4 accent-[var(--nav-strategy)]" aria-label={`${m.name} kan bijdragen`} checked={st.can} onChange={(e) => save(m.id, { ...st, can: e.target.checked })} /></td>
                <td className="px-3 py-1.5 text-center"><input type="checkbox" className="h-4 w-4 accent-[var(--nav-goals)]" aria-label={`${m.name} wil bijdragen`} checked={st.wants} onChange={(e) => save(m.id, { ...st, wants: e.target.checked })} /></td>
              </tr>
            );
          })}</tbody>
        </table>
      )}
    </div>
  );
}
