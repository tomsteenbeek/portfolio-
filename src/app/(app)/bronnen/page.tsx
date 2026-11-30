"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listGoals, listRefs } from "@/server/queries/goals";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { RefForm } from "@/components/goals/ref-form";
import { PillarChip, goalStatusColor } from "@/components/strategy/chips";
import { REF_SOURCES } from "@/lib/domain";

const INTRO: Record<string, string> = {
  "A3-jaarplan": "A3-jaarplan 2027 van het directieteam (versie 11-11-2026). Hieronder de onderdelen waar Digitale Informatie aan bijdraagt.",
  "M&I-rapport": "‘Toekomstbestendige IV-organisatie’ (M&I/Partners, 31 maart 2026): speerpunten, bevindingen, de beweging van → naar en de werkpakketten van de roadmap.",
  Medewerkersinput: "Thema’s uit de jaarplaninput van medewerkers (november 2026), samengevat zonder namen.",
};

/** Koppeling met het A3-jaarplan, het M&I-rapport en de medewerkersinput: per bronitem de doelstellingen die eruit volgen. */
export default function SourcesPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => {
      const [refs, goals, lk] = await Promise.all([listRefs(x), listGoals(x), lookups(x)]);
      return { refs, goals, lk };
    });
    const goalsFor = (id: string) => d.goals.filter((g) => g.refs.some((r) => r.id === id));
    const uncovered = d.refs.filter((r) => r.kind !== "Bevinding" && goalsFor(r.id).length === 0);
    return (
      <>
        <PageHeader title="A3-jaarplan & M&I-rapport" crumbs={[{ label: "Doelen & sturing" }, { label: "A3-jaarplan & M&I" }]}
          description="Waar komen onze doelstellingen vandaan? Elk bronitem toont de doelstellingen die eraan bijdragen; zo is zichtbaar wat nog niet is afgedekt."
          actions={<Dialog trigger="Bronitem toevoegen" title="Bronitem toevoegen" wide><RefForm pillars={d.lk.pillars} /></Dialog>} />
        {d.refs.length > 0 && (
          <div className="mb-4 rounded-lg border border-line bg-surface px-4 py-3 text-[13px] shadow-card">
            <strong className="num">{d.refs.length - uncovered.length}</strong> van {d.refs.length} bronitems afgedekt met een doelstelling
            {uncovered.length > 0 && <> · nog niet afgedekt: {uncovered.slice(0, 6).map((r) => <a key={r.id} href={`#${encodeURIComponent(r.code)}`} className="num mr-1 text-primary hover:underline">{r.code}</a>)}{uncovered.length > 6 ? "…" : ""}</>}
          </div>
        )}
        {REF_SOURCES.map((src) => {
          const refs = d.refs.filter((r) => r.source === src);
          const kinds = [...new Set(refs.map((r) => r.kind))];
          return (
            <Card key={src} className="mb-4">
              <CardHeader title={src} description={INTRO[src]} />
              {refs.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog geen items. Voer het SQL-script met bronnen uit of voeg ze hierboven toe.</p> : kinds.map((k) => (
                <div key={k} className="px-5 pb-4">
                  <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">{k}</h3>
                  <ul className="grid gap-2 lg:grid-cols-2">
                    {refs.filter((r) => r.kind === k).map((r) => {
                      const gs = goalsFor(r.id);
                      return (
                        <li key={r.id} id={r.code} className="scroll-mt-24 rounded-lg border border-line p-3 target:ring-2 target:ring-primary">
                          <div className="flex items-start gap-2">
                            <span className="num shrink-0 rounded border border-line px-1.5 py-0.5 text-[11px] font-semibold text-muted">{r.code}</span>
                            <div className="min-w-0 flex-1">
                              <div className="font-medium">{r.title}</div>
                              {r.from_text && <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px]"><span className="text-muted">{r.from_text}</span><ArrowRight className="h-3.5 w-3.5 text-[var(--nav-goals)]" aria-label="naar" /><strong>{r.to_text}</strong></div>}
                              {r.description && <p className="mt-1 text-[12px] text-muted">{r.description}</p>}
                            </div>
                            <span className="flex shrink-0 gap-1">{r.pillar_numbers.map((n) => <PillarChip key={n} n={n} />)}</span>
                            <Dialog trigger="Bewerken" triggerSize="sm" triggerVariant="ghost" title={`${r.code} bewerken`} wide><RefForm r={r} pillars={d.lk.pillars} /></Dialog>
                          </div>
                          {gs.length > 0 ? (
                            <ul className="mt-2 space-y-0.5 border-t border-line pt-2 text-[13px]">
                              {gs.map((g) => <li key={g.id} className="flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full" style={{ background: goalStatusColor(g.status) }} aria-hidden />
                                <Link href={`/doelen/detail?id=${g.id}`} className="hover:underline"><span className="num text-muted">{g.number}</span> {g.title}</Link></li>)}
                            </ul>
                          ) : r.kind !== "Bevinding" && <p className="mt-2 border-t border-line pt-2 text-[12px] text-warn">Nog geen doelstelling gekoppeld</p>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </Card>
          );
        })}
      </>
    );
  }} />;
}
