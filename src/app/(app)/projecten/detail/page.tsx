"use client";
import Link from "next/link";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { getPortfolioItem } from "@/server/queries/portfolio";
import { getProject } from "@/server/queries/projects";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { ProjectForm } from "@/components/projects/project-form";
import { ArchiveProject } from "@/components/projects/archive-project";
import { Health, Priority, period } from "@/components/portfolio/status";
import { FocusToggle, HealthForm, Milestones, PortfolioFieldsForm } from "@/components/portfolio/project-forms";
import { OwnerLabel } from "@/components/team/owner-select";
import { PRIORITY_INFO, WORK_TYPE_INFO } from "@/lib/domain";
import { fmtDate, fmtDateTime } from "@/lib/format";

export default function ProjectPage() {
  return <AsyncPage render={async (sp) => {
    const id = sp.get("id") ?? "";
    if (!z.string().uuid().safeParse(id).success) notFound();
    const d = await db(async (x) => {
      const [item, base, lk, objectives] = await Promise.all([getPortfolioItem(x, id), getProject(x, id), lookups(x),
        x.query<{ id: string; code: string; title: string }>(`select id, code, title from objectives where archived_at is null order by code`)]);
      return { item, base, lk, objectives };
    });
    if (!d.item || !d.base) notFound();
    const { row: p, milestones, risks, decisions, deps } = d.item!;
    const attention = p.health === "oranje" || p.health === "rood";
    const kv = (label: string, value: React.ReactNode) => <div className="flex justify-between gap-3 border-t border-line py-2 first:border-t-0"><dt className="text-[13px] text-muted">{label}</dt><dd className="text-right text-[13px]">{value}</dd></div>;
    return (
      <>
        <PageHeader eyebrow={`Project ${p.number}`} title={p.name} description={p.expected_result ?? p.description ?? undefined} accent={`var(--pillar-${p.pillar_number})`}
          crumbs={[{ label: "Portfolio", href: "/portfolio" }, { label: p.name.length > 40 ? p.name.slice(0, 40) + "…" : p.name }]}
          meta={<><Priority value={p.priority} /><StatusBadge status={p.status} /><Health value={p.health} updated={p.health_updated_at} />
            <span className="text-[12px] text-subtle">{p.health_updated_at ? `status bijgewerkt ${fmtDateTime(p.health_updated_at)}` : "status nog niet beoordeeld"}</span></>}
          actions={<>{p.planner_url && <a href={p.planner_url} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary")}>Openen in Planner<ExternalLink className="h-4 w-4" aria-hidden /></a>}
            <FocusToggle p={p} />
            <Dialog trigger="Bewerken" triggerVariant="ghost" title="Project bewerken" wide>
              <div className="space-y-6"><section><h3 className="mb-2 font-semibold">Portfolio</h3><PortfolioFieldsForm p={p} objectives={d.objectives} teams={d.lk.teams} /></section>
                <section className="border-t border-line pt-4"><h3 className="mb-2 font-semibold">Projectgegevens</h3><ProjectForm p={d.base} lookups={d.lk} /></section>
                <div className="border-t border-line pt-4"><ArchiveProject id={p.id} /></div></div>
            </Dialog></>} />

        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Card className={attention ? "border-[var(--own-capacity)]" : undefined}>
              <CardHeader title="Gezondheid" actions={<Dialog trigger="Bijwerken" triggerSize="sm" title="Gezondheid bijwerken" wide><HealthForm p={p} team={d.lk.team} /></Dialog>} />
              <CardBody>
                <Health value={p.health} />
                {attention || p.health_problem ? (
                  <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div><dt className="text-[12px] text-muted">Probleem</dt><dd>{p.health_problem ?? <span className="text-subtle">Niet beschreven</span>}</dd></div>
                    <div><dt className="text-[12px] text-muted">Impact</dt><dd>{p.health_impact ?? <span className="text-subtle">Niet beschreven</span>}</dd></div>
                    <div><dt className="text-[12px] text-muted">Benodigde actie of besluit</dt><dd>{p.health_action ?? <span className="text-subtle">Niet beschreven</span>}</dd></div>
                    <div><dt className="text-[12px] text-muted">Wie en wanneer</dt><dd><OwnerLabel name={p.health_owner} empty="Niet bepaald" />{p.health_due ? ` · uiterlijk ${fmtDate(p.health_due)}` : ""}</dd></div>
                  </dl>
                ) : <p className="mt-2 text-[13px] text-muted">{p.health === "grijs" ? "Nog niet beoordeeld. Werk de gezondheid bij zodra het project loopt." : "Geen bijzonderheden."}</p>}
              </CardBody>
            </Card>
            <Card><CardHeader title={`Mijlpalen (${milestones.length})`} /><Milestones projectId={p.id} items={milestones} /></Card>
            {(deps.length > 0 || risks.length > 0 || decisions.length > 0) && (
              <Card><CardHeader title="Afhankelijkheden, risico's en besluiten" />
                <ul className="divide-y divide-line px-5 pb-3 text-sm">
                  {deps.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 py-2"><span><span className="text-muted">{x.direction === "afhankelijk van" ? "Afhankelijk van" : "Nodig voor"}</span> <Link href={`/projecten/detail?id=${x.other_id}`} className="hover:underline">{x.other_name}</Link></span><Health value={x.other_health} short /></li>)}
                  {risks.map((r) => <li key={r.id} className="flex items-center justify-between gap-2 py-2"><Link href={`/risicos/detail?id=${r.id}`} className="hover:underline"><span className="text-muted">Risico</span> {r.title}</Link><span className="num text-[12px] text-muted">score {r.score ?? "?"}</span></li>)}
                  {decisions.map((b) => <li key={b.id} className="flex items-center justify-between gap-2 py-2"><Link href={`/besluiten/detail?id=${b.id}`} className="hover:underline"><span className="text-muted">Besluit</span> {b.subject}</Link><StatusBadge status={b.outcome} /></li>)}
                </ul>
              </Card>
            )}
          </div>
          <Card><CardHeader title="Kenmerken" />
            <CardBody><dl>
              {kv("Pijler", <Link href={`/pijlers/detail?nr=${p.pillar_number}`} className="hover:underline">{p.pillar_number}. {p.pillar_title}</Link>)}
              {kv("Doelstelling", p.objective_id ? <Link href={`/doelstellingen/detail?id=${p.objective_id}`} className="hover:underline">{p.objective_code} {p.objective_title}</Link> : <span className="text-subtle">Nog niet gekoppeld</span>)}
              {kv("Projecteigenaar", <OwnerLabel name={p.lead_name} />)}
              {kv("Verantwoordelijk team", p.team_name ? <Link href={`/teams/detail?team=${p.team_code}`} className="hover:underline">{p.team_name}</Link> : <span className="text-subtle">Nog niet bepaald</span>)}
              {kv("Bijdragende teams", p.contributing_teams.length ? p.contributing_teams.map((t) => t.name).join(", ") : <span className="text-subtle">Geen</span>)}
              {kv("Prioriteit", <span title={PRIORITY_INFO[p.priority ?? ""]}><Priority value={p.priority} /></span>)}
              {kv("Type werk", p.work_type ? <span title={WORK_TYPE_INFO[p.work_type]}>{p.work_type}</span> : <span className="text-subtle">Nog niet ingedeeld</span>)}
              {kv("Periode", period(p.start_date, p.end_date))}
              {kv("Onderwerpen", d.item!.row.topics.length ? <span>{d.item!.row.topics.map((t) => <Link key={t.id} href={`/onderwerpen/detail?id=${t.id}`} className="num mr-1.5 hover:underline" title={t.title}>{t.code}</Link>)}</span> : <span className="text-subtle">Geen</span>)}
            </dl></CardBody>
          </Card>
        </div>
      </>
    );
  }} />;
}
