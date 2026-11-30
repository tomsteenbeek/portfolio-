"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { getObjective, listPortfolio } from "@/server/queries/portfolio";
import { teamOptions } from "@/server/queries/team";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { Health, NextMilestone, Priority } from "@/components/portfolio/status";
import { ObjectiveForm } from "@/components/strategy/objective-form";
import { OwnerLabel } from "@/components/team/owner-select";
import { fmtDateTime } from "@/lib/format";

export default function ObjectivePage() {
  return <AsyncPage render={async (sp) => {
    const id = sp.get("id");
    if (!id) notFound();
    const d = await db(async (x) => ({ obj: await getObjective(x, id!), portfolio: await listPortfolio(x), team: await teamOptions(x) }));
    if (!d.obj) notFound();
    const { o, topics, results } = d.obj!;
    const projects = d.portfolio.filter((p) => p.objective_id === o.id);
    const active = projects.filter((p) => ["Now", "Next"].includes(p.priority ?? ""));
    const other = projects.filter((p) => !active.includes(p));
    return (
      <>
        <PageHeader eyebrow={`Doelstelling ${o.code}`} title={o.title} accent={`var(--pillar-${o.pillar_number})`}
          crumbs={[{ label: "Strategie", href: "/strategie" }, { label: `Pijler ${o.pillar_number}`, href: `/pijlers/detail?nr=${o.pillar_number}` }, { label: o.code }]}
          meta={<><Health value={o.health} updated={o.health_updated_at} />{o.health_updated_at && <span className="text-[12px] text-subtle">bijgewerkt {fmtDateTime(o.health_updated_at)}</span>}</>}
          actions={<Dialog trigger="Bewerken" triggerVariant="ghost" title={`Doelstelling ${o.code}`} wide><ObjectiveForm o={o} team={d.team} /></Dialog>} />
        <dl className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface p-4 sm:col-span-3"><dt className="text-[12px] font-medium text-muted">Gewenst resultaat</dt>
            <dd className="mt-1 text-[15px]">{o.desired_result ?? <span className="text-subtle">Nog te beschrijven</span>}</dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">Eigenaar</dt><dd className="mt-1"><OwnerLabel name={o.owner_name} /></dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">Beoogde realisatie</dt><dd className="mt-1">{o.due ?? <span className="text-subtle">Nog niet bepaald</span>}</dd></div>
          <div className="rounded-lg border border-line bg-surface p-4"><dt className="text-[12px] font-medium text-muted">Pijler</dt><dd className="mt-1"><Link href={`/pijlers/detail?nr=${o.pillar_number}`} className="hover:underline">{o.pillar_number}. {o.pillar_title}</Link></dd></div>
        </dl>
        {o.health_note && <p className="mb-6 rounded-md bg-surface-muted px-4 py-2 text-[13px]">{o.health_note}</p>}

        <Card>
          <CardHeader title={`Projecten en initiatieven (${active.length} actief of next)`} />
          {active.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog geen actief of eerstvolgend project voor deze doelstelling.</p> : (
            <table className="w-full text-[13px]"><caption className="sr-only">Projecten</caption>
              <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr><th className="px-5 py-2 font-medium">Project</th><th className="px-3 py-2 font-medium">Eigenaar</th><th className="px-3 py-2 font-medium">Prioriteit</th><th className="px-3 py-2 font-medium">Gezondheid</th><th className="px-3 py-2 font-medium">Eerstvolgende mijlpaal</th></tr></thead>
              <tbody>{active.map((p) => (
                <tr key={p.id} className="border-t border-line"><td className="px-5 py-2"><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:underline">{p.name}</Link></td>
                  <td className="px-3 py-2"><OwnerLabel name={p.lead_name} empty="–" /></td><td className="px-3 py-2"><Priority value={p.priority} /></td>
                  <td className="px-3 py-2"><Health value={p.health} short /></td><td className="px-3 py-2"><NextMilestone m={p.next_milestone} /></td></tr>))}</tbody>
            </table>
          )}
          {other.length > 0 && (
            <details className="border-t border-line px-5 py-3 text-[13px]"><summary className="cursor-pointer text-muted">{other.length} andere projecten (Later, On hold, Afgerond, Niet uitvoeren)</summary>
              <ul className="mt-2 space-y-1">{other.map((p) => <li key={p.id} className="flex items-center gap-2"><Priority value={p.priority} /><Link href={`/projecten/detail?id=${p.id}`} className="hover:underline">{p.name}</Link></li>)}</ul>
            </details>
          )}
        </Card>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title={`Meetbare resultaten (${results.length})`} />
            {results.length === 0 ? <p className="px-5 pb-4 text-sm text-muted">Nog geen meetbare resultaten.</p> : (
              <ul className="divide-y divide-line text-sm">{results.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-3 px-5 py-2">
                  <span className="min-w-0"><Link href={`/doelen/detail?id=${r.id}`} className="hover:underline">{r.title}</Link>
                    <span className="block text-[12px] text-muted">{r.measure ? `${r.measure}${r.target ? ` → ${r.target}` : ""}` : "Indicator nog in te vullen"}</span></span>
                  <StatusBadge status={r.status} />
                </li>))}</ul>
            )}
          </Card>
          <Card>
            <CardHeader title={`Onderliggende onderwerpen (${topics.length})`} />
            <CardBody>
              <details><summary className="cursor-pointer text-[13px] text-muted">Toon onderwerpen</summary>
                <ul className="mt-2 space-y-1 text-[13px]">{topics.map((t) => <li key={t.id}><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>)}</ul>
              </details>
            </CardBody>
          </Card>
        </div>
      </>
    );
  }} />;
}
