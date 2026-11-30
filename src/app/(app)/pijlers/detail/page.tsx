"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { pillarDetail } from "@/server/queries/overview";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Text } from "@/components/ui/dl";
import { PillarForm } from "@/components/pillar-form";
import { PrintButton } from "@/components/common/print-button";
import { fmtDate, fmtNumber } from "@/lib/format";
import { ArrowRight, ExternalLink, Plus } from "lucide-react";
import { LevelBar, Measurable, RefChip, TeamChip, goalStatusColor } from "@/components/strategy/chips";
import { OwnerLabel } from "@/components/team/owner-select";
import { OWNER_SPECIAL, QUARTERS } from "@/lib/domain";

export default function PillarPage() {
  return <AsyncPage render={async (sp) => {
    const nr = Number(sp.get("nr"));
    if (!Number.isInteger(nr)) notFound();
    const d = await db((x) => pillarDetail(x, nr));
    if (!d) notFound();
    const { p } = d;
    const owned = d.topics.filter((t) => t.owner_name && !(OWNER_SPECIAL as readonly string[]).includes(t.owner_name)).length;
    return (
      <>
        <PageHeader title={<><span className="font-normal text-muted">Pijler {p.number} · </span>{p.title}</>} description={p.objective}
          crumbs={[{ label: "Pijlers", href: "/pijlers" }, { label: `Pijler ${p.number}` }]}
          actions={<><PrintButton /><Dialog trigger="Pijler bewerken" title={`Pijler ${p.number} bewerken`} wide><PillarForm p={p} results={d.results.map((r) => r.text)} /></Dialog></>} />

        <div className="mb-4 h-1.5 rounded-full" style={{ background: `var(--pillar-${p.number})` }} aria-hidden />
        <nav aria-label="Niveaus binnen deze pijler" className="mb-4 flex flex-wrap items-center gap-2 text-[13px]">
          {[["#doelen", `Doelstellingen (${d.goals.length})`], ["#onderwerpen", `Onderwerpen (${d.topics.length})`], ["#projecten", `Projecten (${d.projects.length})`], ["#kpis", `KPI's (${d.kpis.length})`]].map(([h, l], i) => (
            <span key={h} className="inline-flex items-center gap-2">{i > 0 && <span className="text-subtle" aria-hidden>→</span>}<a href={h} className="rounded-full border border-line bg-surface px-3 py-1 hover:border-primary">{l}</a></span>
          ))}
          {d.teams.length > 0 && <span className="ml-auto inline-flex flex-wrap items-center gap-1.5"><span className="text-muted">Teams:</span>{d.teams.map((t) => <TeamChip key={t.id} name={t.name} code={t.code} icon={t.icon} />)}</span>}
        </nav>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2"><CardHeader title="Ambitieniveau: van → naar" description="Aanpassen via Pijler bewerken" />
            <CardBody>
              <LevelBar now={p.level_now} target={p.level_target} />
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                <div className="rounded-md bg-surface-muted p-3"><div className="text-[12px] font-medium uppercase tracking-wide text-muted">Waar staan we nu</div><Text value={p.level_now_text} /></div>
                <div className="rounded-md p-3" style={{ background: "color-mix(in srgb, var(--nav-goals) 12%, transparent)" }}><div className="text-[12px] font-medium uppercase tracking-wide text-muted">Waar willen we naartoe</div><Text value={p.level_target_text} /></div>
              </div>
              {d.refs.filter((r) => r.kind === "Van-naar").length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-[13px]">
                  <li className="text-[12px] font-medium text-muted">Beweging volgens het M&amp;I-rapport</li>
                  {d.refs.filter((r) => r.kind === "Van-naar").map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-1.5"><RefChip code={r.code} source={r.source} title={r.title} /><span className="font-medium">{r.title}:</span>
                      <span className="text-muted">{r.from_text}</span><ArrowRight className="h-3.5 w-3.5 text-[var(--nav-goals)]" aria-label="naar" /><span>{r.to_text}</span></li>))}
                </ul>
              )}
            </CardBody>
          </Card>
          <Card><CardHeader title="Gewenste resultaten" /><CardBody>
            <ul className="list-disc space-y-1 pl-5 text-sm">{d.results.map((r, i) => <li key={i}>{r.text}</li>)}</ul>
            <div className="mt-3 border-t border-line pt-3 text-[12px] font-medium text-muted">Meerjarenambitie</div>
            <div className="text-sm whitespace-pre-wrap"><Text value={p.ambition_multi_year} /></div>
            {d.refs.filter((r) => r.kind !== "Van-naar").length > 0 && (
              <div className="mt-3 border-t border-line pt-3"><div className="mb-1 text-[12px] font-medium text-muted">A3-jaarplan &amp; M&amp;I</div>
                <ul className="space-y-1 text-[13px]">{d.refs.filter((r) => r.kind !== "Van-naar").map((r) => <li key={r.id} className="flex items-start gap-1.5"><RefChip code={r.code} source={r.source} title={r.title} />{r.title}</li>)}</ul></div>
            )}
          </CardBody></Card>
        </div>

        <Card className="mt-4" id="doelen">
          <CardHeader title={`Doelstellingen (${d.goals.length})`} description="Meetbare resultaten binnen deze pijler"
            actions={<LinkButton size="sm" href={`/doelen?pijler=${p.number}`}>Alle doelstellingen</LinkButton>} />
          {d.goals.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog geen doelstellingen. Voeg ze toe onder Doelstellingen.</p> : (
            <ul className="divide-y divide-line text-sm">{d.goals.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center gap-2 px-5 py-2.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: goalStatusColor(g.status) }} aria-hidden />
                <Link href={`/doelen/detail?id=${g.id}`} className="min-w-0 flex-1 font-medium hover:text-primary hover:underline"><span className="num text-muted">{g.number}</span> {g.title}</Link>
                {g.refs.map((c) => <span key={c} className="num rounded border border-line px-1 text-[11px] text-muted">{c}</span>)}
                <span className="text-[12px] text-muted">{g.team_name ?? "Teambreed"} · {g.due ?? "geen termijn"}</span>
                <Measurable measure={g.measure} target={g.target} /><StatusBadge status={g.status} />
              </li>))}</ul>
          )}
        </Card>

        <Card className="mt-4">
          <CardHeader title="Ambitie 2027" description={p.ambition_year ?? "Samenvatting nog niet ingevuld"} />
          <ol className="grid gap-3 px-5 pb-5 sm:grid-cols-2 xl:grid-cols-4">
            {QUARTERS.map((q, i) => {
              const v = p[`ambition_${q}`];
              return (
                <li key={q} className={`relative rounded-lg border p-4 pt-5 ${v ? "border-line bg-surface-muted/60" : "border-dashed border-line"}`}>
                  <span className="absolute -top-2.5 left-3 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: `var(--pillar-${p.number})` }}>Q{i + 1} 2027</span>
                  {v ? <p className="text-sm whitespace-pre-wrap">{v}</p> : <p className="text-[13px] text-subtle">Nog in te vullen via Pijler bewerken</p>}
                </li>
              );
            })}
          </ol>
        </Card>

        <Card className="mt-4" id="onderwerpen">
          <CardHeader title={`Onderwerpen (${d.topics.length})`} description={`${owned} met eigenaar · onderwerpen worden gaandeweg aangescherpt en aangevuld`}
            actions={<LinkButton size="sm" href={`/onderwerpen/nieuw?pijler=${p.number}`}><Plus className="h-4 w-4" aria-hidden />Onderwerp</LinkButton>} />
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]"><caption className="sr-only">Onderwerpen</caption>
              <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
                <th className="px-4 py-2 font-medium">ID</th><th className="px-4 py-2 font-medium">Onderwerp</th><th className="px-4 py-2 font-medium">Eigenaar</th><th className="px-4 py-2 font-medium">Team</th>
                <th className="px-4 py-2 font-medium">Niveau</th><th className="px-4 py-2 font-medium">Planning</th><th className="px-4 py-2 font-medium">Doelen</th><th className="px-4 py-2 font-medium">Projecten</th></tr></thead>
              <tbody>{d.topics.map((t) => (
                <tr key={t.id} className="border-t border-line align-top">
                  <td className="num px-4 py-2 text-muted">{t.code}</td>
                  <td className="px-4 py-2"><Link href={`/onderwerpen/detail?id=${t.id}`} className="font-medium hover:text-primary hover:underline">{t.title}</Link>
                    {t.description && <p className="line-clamp-2 text-[12px] text-muted">{t.description}</p>}</td>
                  <td className="px-4 py-2"><OwnerLabel name={t.owner_name} empty="–" /></td>
                  <td className="px-4 py-2 text-muted">{t.team_name ?? "–"}</td>
                  <td className="px-4 py-2"><LevelBar now={t.level_now} target={t.level_target} compact /></td>
                  <td className="num px-4 py-2 text-muted">{t.planned_quarter ?? "–"}</td>
                  <td className="num px-4 py-2">{t.goal_count || <span className="text-subtle">–</span>}</td>
                  <td className="num px-4 py-2">{t.project_count || <span className="text-subtle">–</span>}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </Card>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card id="kpis"><CardHeader title={`KPI's (${d.kpis.length})`} actions={<LinkButton size="sm" href="/kpis"><Plus className="h-4 w-4" aria-hidden />KPI</LinkButton>} />
            {d.kpis.length === 0 ? <p className="px-5 py-4 text-sm text-muted">Nog geen KPI&apos;s gekoppeld.</p> : (
              <ul className="divide-y divide-line text-sm">{d.kpis.map((k) => (
                <li key={k.id} className="px-5 py-2.5">
                  <Link href={`/kpis/detail?id=${k.id}`} className="font-medium hover:text-primary hover:underline">{k.name}</Link>
                  <div className="text-[12px] text-muted">
                    {k.topic && <>{k.topic} · </>}Actueel {k.latest === null ? "onbekend" : fmtNumber(k.latest)}{k.unit ? ` ${k.unit}` : ""} · streef {k.target_value === null ? "nog niet vastgesteld" : fmtNumber(k.target_value)}
                    {k.owner_name && <> · {k.owner_name}</>}
                  </div>
                </li>))}</ul>
            )}
          </Card>
          <Card id="projecten"><CardHeader title={`Projecten & initiatieven (${d.projects.length})`} description="Bijgehouden in Planner" actions={<LinkButton size="sm" href="/projecten"><Plus className="h-4 w-4" aria-hidden />Project</LinkButton>} />
            {d.projects.length === 0 ? <p className="px-5 py-4 text-sm text-muted">Nog geen projecten of initiatieven gekoppeld.</p> : (
              <ul className="divide-y divide-line text-sm">{d.projects.map((j) => (
                <li key={j.id} className="flex items-start justify-between gap-3 px-5 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/projecten/detail?id=${j.id}`} className="font-medium hover:text-primary hover:underline">{j.name}</Link>
                    <div className="text-[12px] text-muted"><OwnerLabel name={j.lead_name} empty="Geen trekker" />{j.end_date ? ` · t/m ${fmtDate(j.end_date)}` : ""}{j.topics.length ? ` · ${j.topics.join(", ")}` : ""}</div>
                  </div>
                  <span className="flex shrink-0 items-center gap-2">
                    {j.planner_url && <a href={j.planner_url} target="_blank" rel="noopener noreferrer" className="text-primary" aria-label={`${j.name} openen in Planner`}><ExternalLink className="h-4 w-4" /></a>}
                    <StatusBadge status={j.status} />
                  </span>
                </li>))}</ul>
            )}
          </Card>
        </div>
      </>
    );
  }} />;
}
