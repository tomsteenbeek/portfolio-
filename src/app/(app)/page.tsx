"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { managementData, rollupHealth } from "@/server/queries/portfolio";
import { pillarSummaries } from "@/server/queries/overview";
import { Card, CardHeader } from "@/components/ui/card";
import { PrintButton } from "@/components/common/print-button";
import { Health, NextMilestone, Priority } from "@/components/portfolio/status";
import { OwnerLabel } from "@/components/team/owner-select";
import { In } from "@/lib/perspective";
import { PRIORITIES } from "@/lib/domain";
import { fmtDate } from "@/lib/format";

function Indicator({ label, value, href, note }: { label: string; value: number; href: string; note?: string }) {
  return (
    <Link href={href} className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card transition-colors hover:border-line-strong">
      <div className="text-[12px] font-medium text-muted">{label}</div>
      <div className="num mt-0.5 text-[28px] font-semibold leading-tight">{value}</div>
      {note && <div className="text-[12px] text-subtle">{note}</div>}
    </Link>
  );
}

const firstSentence = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

export default function DashboardPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ m: await managementData(x), pillars: await pillarSummaries(x) }));
    const { m } = d;
    const today = new Date().toISOString().slice(0, 10);
    const active = m.portfolio.filter((p) => p.priority === "Now");
    const open = m.portfolio.filter((p) => !["Afgerond", "Niet uitvoeren"].includes(p.priority ?? ""));
    const focus = m.portfolio.filter((p) => p.is_focus).sort((a, b) => (a.focus_order ?? 99) - (b.focus_order ?? 99)).slice(0, 5);
    const attention = open.filter((p) => p.health === "rood" || p.health === "oranje");
    const late = active.filter((p) => (p.end_date && p.end_date < today) || (p.next_milestone && p.next_milestone.due_date < today));
    const finished = m.portfolio.filter((p) => p.priority === "Afgerond").sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 5);
    const attentionCount = attention.length + late.filter((p) => !attention.includes(p)).length;

    return (
      <>
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-muted">Digitale Informatie · Jaarplan 2027</div>
            <h1 className="mt-1 text-[24px] font-semibold leading-snug">Van reactief beheer naar proactieve regie</h1>
            <p className="text-[15px] text-muted">Een betrouwbare digitale basis voor een toekomstbestendige gemeente.</p>
          </div>
          <PrintButton />
        </header>

        <section aria-label="Kerncijfers" className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Indicator label="Actieve projecten (Now)" value={active.length} href="/portfolio?prioriteit=Now" />
          <Indicator label="Strategische doelstellingen" value={m.objectives.length} href="/strategie" />
          <Indicator label="Vragen aandacht" value={attentionCount} href="/portfolio?weergave=aandacht" note="oranje, rood of verlopen" />
          <Indicator label="Openstaande besluiten" value={m.decisions.length} href="/besluiten" />
          <Indicator label="Mijlpalen behaald" value={m.achievedThisQuarter} href="/rapportage" note="dit kwartaal" />
        </section>

        <section aria-labelledby="focus" className="mt-8">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="focus" className="text-[17px] font-semibold">Onze huidige focus</h2>
            <Link href="/portfolio" className="text-[13px] text-primary hover:underline">Focus kiezen in het portfolio</Link></div>
          {focus.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">Nog geen focus gekozen. Markeer maximaal vijf projecten als focus in het portfolio.</p>
          ) : (
            <ol className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
              {focus.map((p, i) => (
                <li key={p.id} className="grid gap-2 border-t border-line px-4 py-3 first:border-t-0 md:grid-cols-[2rem_1.4fr_1.4fr_10rem_1.2fr_8rem] md:items-center">
                  <span className="num text-[20px] font-semibold text-subtle">{i + 1}</span>
                  <Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:text-primary hover:underline">{p.name}</Link>
                  <span className="text-[13px] text-muted">{p.expected_result ?? p.objective_title ?? <span className="text-subtle">Resultaat nog te beschrijven</span>}</span>
                  <span className="text-[13px]"><OwnerLabel name={p.lead_name} empty="Geen eigenaar" /></span>
                  <NextMilestone m={p.next_milestone} />
                  <Health value={p.health} short updated={p.health_updated_at} />
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="pijlers" className="mt-8">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="pijlers" className="text-[17px] font-semibold">Strategische pijlers</h2>
            <Link href="/strategie" className="text-[13px] text-primary hover:underline">Naar strategie</Link></div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {d.pillars.map((p) => {
              const items = m.portfolio.filter((x) => x.pillar_number === p.number);
              const n = items.filter((x) => x.priority === "Now").length;
              return (
                <li key={p.id}>
                  <Link href={`/pijlers/detail?nr=${p.number}`} className="flex h-full flex-col rounded-lg border border-line bg-surface p-4 shadow-card transition-colors hover:border-line-strong"
                    style={{ borderTop: `3px solid var(--pillar-${p.number})` }}>
                    <span className="text-[12px] text-muted">Pijler {p.number}</span>
                    <span className="mt-0.5 font-semibold leading-snug">{p.short_title ?? p.title}</span>
                    <span className="mt-1 line-clamp-2 text-[12px] text-muted">{firstSentence(p.objective)}</span>
                    <span className="mt-auto space-y-1 border-t border-line pt-2 text-[12px]">
                      <span className="block"><strong className="num text-ink">{n}</strong> actieve projecten</span>
                      <Health value={rollupHealth(items)} short />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <In p={["strategisch", "tactisch"]}>
            <Card>
              <CardHeader title="Managementaandacht" description="Alleen afwijkingen; details op de detailpagina" />
              <ul className="divide-y divide-line px-5 pb-3 text-sm">
                {attention.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-2">
                    <span className="min-w-0"><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                      {p.health_problem && <span className="block truncate text-[12px] text-muted">{p.health_problem}</span>}</span>
                    <Health value={p.health} short />
                  </li>
                ))}
                {late.filter((p) => !attention.includes(p)).slice(0, Math.max(0, 6 - attention.length)).map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-2">
                    <Link href={`/projecten/detail?id=${p.id}`} className="min-w-0 font-medium hover:underline">{p.name}</Link>
                    <span className="whitespace-nowrap text-[12px] font-medium text-bad">Vertraagd</span>
                  </li>
                ))}
                {m.risks.slice(0, 3).map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-3 py-2">
                    <Link href={`/risicos/detail?id=${r.id}`} className="min-w-0 hover:underline"><span className="text-muted">Risico</span> {r.title}</Link>
                    <span className="num whitespace-nowrap text-[12px] font-medium text-bad">score {r.score}</span>
                  </li>
                ))}
                {m.overloaded.map((t) => (
                  <li key={t.id} className="flex items-start justify-between gap-3 py-2">
                    <Link href={`/teams/detail?team=${t.code}`} className="min-w-0 hover:underline"><span className="text-muted">Capaciteit</span> {t.name}</Link>
                    <span className="num whitespace-nowrap text-[12px] font-medium text-warn">{t.now} actief / max {t.wip_limit}</span>
                  </li>
                ))}
                {m.decisions.slice(0, 3).map((b) => (
                  <li key={b.id} className="flex items-start justify-between gap-3 py-2">
                    <Link href={`/besluiten/detail?id=${b.id}`} className="min-w-0 hover:underline"><span className="text-muted">Besluit</span> {b.subject}</Link>
                    <span className="whitespace-nowrap text-[12px] text-muted">{b.decision_body ?? "Openstaand"}</span>
                  </li>
                ))}
                {attentionCount > 10 && (
                  <li className="py-2"><Link href="/portfolio?weergave=aandacht" className="text-[13px] text-primary hover:underline">Alle {attentionCount} projecten die aandacht vragen</Link></li>
                )}
                {attention.length + late.length + m.risks.length + m.overloaded.length + m.decisions.length === 0 && (
                  <li className="py-3 text-muted">Geen afwijkingen gemeld. Projecten zonder beoordeling staan op grijs en tellen hier niet mee.</li>
                )}
              </ul>
            </Card>
          </In>
          <Card>
            <CardHeader title="Recente resultaten" description="Behaalde mijlpalen en afgeronde projecten" />
            <ul className="divide-y divide-line px-5 pb-3 text-sm">
              {m.achieved.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-2">
                  <span className="min-w-0">{a.title}<Link href={`/projecten/detail?id=${a.project_id}`} className="block truncate text-[12px] text-muted hover:underline">{a.project_name}</Link></span>
                  <span className="whitespace-nowrap text-[12px] text-muted">{fmtDate(a.achieved_on)}</span>
                </li>
              ))}
              {finished.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3 py-2">
                  <Link href={`/projecten/detail?id=${p.id}`} className="min-w-0 hover:underline">{p.name}</Link>
                  <span className="whitespace-nowrap text-[12px] text-ok">Afgerond</span>
                </li>
              ))}
              {m.achieved.length + finished.length === 0 && <li className="py-3 text-muted">Nog geen behaalde mijlpalen of afgeronde projecten vastgelegd.</li>}
            </ul>
          </Card>
          <In p={["tactisch"]}>
            <Card className="lg:col-span-2">
              <CardHeader title="Portfolio in één oogopslag" actions={<Link href="/portfolio?weergave=bord" className="inline-flex items-center gap-1 text-[13px] text-primary hover:underline">Prioriteitenbord <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>} />
              <ul className="grid grid-cols-3 gap-2 px-5 pb-5 md:grid-cols-6">
                {PRIORITIES.map((pr) => (
                  <li key={pr}><Link href={`/portfolio?prioriteit=${encodeURIComponent(pr)}`} className="flex flex-col items-start gap-1 rounded-md border border-line p-3 hover:border-line-strong">
                    <Priority value={pr} /><span className="num text-[22px] font-semibold">{m.portfolio.filter((p) => p.priority === pr).length}</span></Link></li>
                ))}
              </ul>
            </Card>
          </In>
        </div>
      </>
    );
  }} />;
}
