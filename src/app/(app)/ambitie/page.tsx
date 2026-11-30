"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarSummaries } from "@/server/queries/overview";
import { listRefs } from "@/server/queries/goals";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { LevelBar, LevelLegend, PillarChip, RefChip } from "@/components/strategy/chips";
import { AMBITION_LEVELS } from "@/lib/domain";

/** Waar staan we nu en waar willen we naartoe: ambitieniveau per pijler en de beweging uit het M&I-rapport. */
export default function AmbitionPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ pillars: await pillarSummaries(x), refs: await listRefs(x) }));
    const moves = d.refs.filter((r) => r.kind === "Van-naar");
    const filled = d.pillars.filter((p) => p.level_now && p.level_target).length;
    return (
      <>
        <PageHeader title="Ambitie: van → naar" crumbs={[{ label: "Doelen & sturing" }, { label: "Ambitie" }]}
          description="Waar staan we nu en waar willen we naartoe? Per pijler op een schaal van 1 tot 5, en de beweging die het M&I-rapport beschrijft." />
        <Card>
          <CardHeader title="Ambitieniveau per pijler" description={`${filled} van ${d.pillars.length} pijlers ingevuld · aanpassen via de pijler (Pijler bewerken)`} />
          <div className="px-5 pb-2"><LevelLegend /></div>
          <ul className="divide-y divide-line">
            {d.pillars.map((p) => (
              <li key={p.id} className="grid items-center gap-3 px-5 py-3 md:grid-cols-[16rem_1fr_1fr]">
                <Link href={`/pijlers/detail?nr=${p.number}`} className="flex items-center gap-2 font-medium hover:text-primary hover:underline"><PillarChip n={p.number} link={false} />{p.short_title ?? p.title}</Link>
                <LevelBar now={p.level_now} target={p.level_target} />
                <div className="grid gap-1 text-[12px]">
                  <div><span className="text-muted">Nu: </span>{p.level_now_text ?? <span className="text-subtle">nog te beschrijven</span>}</div>
                  <div><span className="text-muted">Naar: </span>{p.level_target_text ?? <span className="text-subtle">nog te beschrijven</span>}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="mt-4">
          <CardHeader title="De beweging volgens het M&I-rapport" description="Rapport ‘Toekomstbestendige IV-organisatie’ (M&I/Partners, 2026), §2.9: de richting van Bodegraven-Reeuwijk" />
          {moves.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog niet geladen. Voer het SQL-script met de bronnen uit (zie README) of voeg ze toe onder A3-jaarplan &amp; M&amp;I.</p> : (
            <ol className="grid gap-2 px-5 pb-5 md:grid-cols-2">
              {moves.map((r) => (
                <li key={r.id} id={r.code} className="rounded-lg border border-line p-3">
                  <div className="flex items-center gap-2"><RefChip code={r.code} source={r.source} /><span className="font-medium">{r.title}</span>
                    <span className="ml-auto flex gap-1">{r.pillar_numbers.map((n) => <PillarChip key={n} n={n} />)}</span></div>
                  <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[13px]">
                    <span className="rounded-md bg-surface-muted px-2 py-1.5">{r.from_text}</span>
                    <ArrowRight className="h-4 w-4 text-[var(--nav-goals)]" aria-label="naar" />
                    <span className="rounded-md px-2 py-1.5 font-medium" style={{ background: "color-mix(in srgb, var(--nav-goals) 14%, transparent)" }}>{r.to_text}</span>
                  </div>
                  {r.goals > 0 && <Link href={`/doelen?bron=M%26I-rapport`} className="mt-1 inline-block text-[12px] text-primary hover:underline">{r.goals} doelstelling(en)</Link>}
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card className="mt-4">
          <CardHeader title="Schaal" />
          <dl className="grid gap-2 px-5 pb-5 sm:grid-cols-5">
            {AMBITION_LEVELS.map((l) => (
              <div key={l.level} className="rounded-md border border-line p-3"><dt className="font-semibold"><span className="num">{l.level}</span> · {l.label}</dt><dd className="mt-1 text-[12px] text-muted">{l.text}</dd></div>
            ))}
          </dl>
        </Card>
      </>
    );
  }} />;
}
