"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { managementData } from "@/server/queries/portfolio";
import { pillarSummaries } from "@/server/queries/overview";
import { PageHeader } from "@/components/ui/page-header";
import { PrintButton } from "@/components/common/print-button";
import { Health, NextMilestone, Priority } from "@/components/portfolio/status";
import { OwnerLabel } from "@/components/team/owner-select";
import { HEALTH, HEALTH_LABEL } from "@/lib/domain";
import { fmtDate } from "@/lib/format";

/** Managementrapportage: één pagina voor team-, portfolio- en directieoverleg; printbaar als PDF. */
export default function ReportPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => ({ m: await managementData(x), pillars: await pillarSummaries(x),
      upcoming: await x.query<{ id: string; title: string; due_date: string; project_id: string; project_name: string }>(
        `select m.id, m.title, m.due_date, j.id as project_id, j.name as project_name from milestones m join projects j on j.id = m.project_id
          where m.status in ('Open','Verschoven') and m.due_date between current_date and current_date + 90 and j.archived_at is null order by m.due_date limit 12`) }));
    const { m } = d;
    const today = new Date().toISOString().slice(0, 10);
    const focus = m.portfolio.filter((p) => p.is_focus).sort((a, b) => (a.focus_order ?? 99) - (b.focus_order ?? 99));
    const open = m.portfolio.filter((p) => !["Afgerond", "Niet uitvoeren"].includes(p.priority ?? ""));
    const deviations = open.filter((p) => p.health === "rood" || p.health === "oranje" || (p.priority === "Now" && p.end_date && p.end_date < today));
    const next = m.portfolio.filter((p) => p.priority === "Next").slice(0, 8);
    const H = ({ n, t }: { n: number; t: string }) => <h2 className="mb-2 mt-8 border-b border-line pb-1 text-[17px] font-semibold first:mt-0"><span className="num mr-2 text-muted">{n}.</span>{t}</h2>;
    return (
      <>
        <PageHeader eyebrow={`Managementrapportage · ${fmtDate(today)}`} title="Digitale Informatie – stand van zaken"
          description="Van reactief beheer naar proactieve regie. Alle cijfers komen rechtstreeks uit het portfolio."
          actions={<><PrintButton /><Link href="/kpis" className="text-[13px] text-primary hover:underline">KPI&apos;s</Link><Link href="/risicos" className="text-[13px] text-primary hover:underline">Risico&apos;s</Link>
            <Link href="/besluiten" className="text-[13px] text-primary hover:underline">Besluiten</Link><Link href="/jaarplan" className="text-[13px] text-primary hover:underline">Jaarplan</Link></>} />
        <article className="max-w-5xl rounded-lg border border-line bg-surface p-6 shadow-card print:border-0 print:p-0 print:shadow-none">
          <H n={1} t="Belangrijkste prioriteiten" />
          {focus.length ? <ol className="space-y-1.5 text-sm">{focus.map((p, i) => (
            <li key={p.id} className="grid gap-2 md:grid-cols-[1.5rem_1fr_10rem_10rem]"><span className="num text-muted">{i + 1}</span>
              <span><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:underline">{p.name}</Link>{p.expected_result && <span className="block text-[12px] text-muted">{p.expected_result}</span>}</span>
              <OwnerLabel name={p.lead_name} empty="–" /><Health value={p.health} short /></li>))}</ol>
            : <p className="text-sm text-muted">Nog geen focus vastgesteld.</p>}

          <H n={2} t="Voortgang op doelstellingen" />
          <table className="w-full text-[13px]"><caption className="sr-only">Doelstellingen per pijler en status</caption>
            <thead className="text-left text-[12px] text-muted"><tr><th className="py-1 font-medium">Pijler</th>{HEALTH.map((h) => <th key={h} className="font-medium">{HEALTH_LABEL[h]}</th>)}<th className="font-medium">Actieve projecten</th></tr></thead>
            <tbody>{d.pillars.map((p) => {
              const obj = m.objectives.filter((o) => o.pillar_number === p.number);
              return <tr key={p.id} className="border-t border-line"><td className="py-1.5"><Link href={`/pijlers/detail?nr=${p.number}`} className="hover:underline">{p.number}. {p.short_title ?? p.title}</Link></td>
                {HEALTH.map((h) => <td key={h} className="num">{obj.filter((o) => o.health === h).length || <span className="text-subtle">–</span>}</td>)}
                <td className="num">{m.portfolio.filter((x) => x.pillar_number === p.number && x.priority === "Now").length}</td></tr>;
            })}</tbody>
          </table>

          <H n={3} t="Behaalde resultaten" />
          <ul className="space-y-1 text-sm">{m.achieved.map((a) => <li key={a.id}>{a.title} <span className="text-[12px] text-muted">· {a.project_name} · {fmtDate(a.achieved_on)}</span></li>)}
            {m.portfolio.filter((p) => p.priority === "Afgerond").slice(0, 5).map((p) => <li key={p.id}>{p.name} <span className="text-[12px] text-ok">· afgerond</span></li>)}
            {m.achieved.length === 0 && !m.portfolio.some((p) => p.priority === "Afgerond") && <li className="text-muted">Geen resultaten vastgelegd in deze periode.</li>}</ul>

          <H n={4} t="Afwijkingen" />
          {deviations.length ? <ul className="space-y-2 text-sm">{deviations.map((p) => (
            <li key={p.id} className="grid gap-1 md:grid-cols-[1fr_8rem]"><span><Link href={`/projecten/detail?id=${p.id}`} className="font-medium hover:underline">{p.name}</Link>
              {p.health_problem && <span className="block text-[12px] text-muted">Probleem: {p.health_problem}{p.health_action ? ` · Actie: ${p.health_action}` : ""}{p.health_due ? ` · uiterlijk ${fmtDate(p.health_due)}` : ""}</span>}</span>
              <Health value={p.health} short /></li>))}</ul> : <p className="text-sm text-muted">Geen afwijkingen gemeld.</p>}

          <H n={5} t="Risico's" />
          {m.risks.length ? <ul className="space-y-1 text-sm">{m.risks.map((r) => <li key={r.id}><Link href={`/risicos/detail?id=${r.id}`} className="hover:underline">{r.title}</Link> <span className="num text-[12px] text-muted">· score {r.score}</span></li>)}</ul>
            : <p className="text-sm text-muted">Geen hoge risico&apos;s (score 15 of hoger) in het risicoregister.</p>}

          <H n={6} t="Capaciteitsknelpunten" />
          {m.overloaded.length ? <ul className="space-y-1 text-sm">{m.overloaded.map((t) => <li key={t.id}>{t.name}: {t.now} actieve projecten, afgesproken maximum {t.wip_limit}</li>)}</ul>
            : <p className="text-sm text-muted">Geen teams boven het afgesproken maximum aan actieve projecten. (Alleen zichtbaar voor teams waarvoor een maximum is ingesteld.)</p>}

          <H n={7} t="Gevraagde besluiten" />
          {m.decisions.length ? <ul className="space-y-1 text-sm">{m.decisions.map((b) => <li key={b.id}><Link href={`/besluiten/detail?id=${b.id}`} className="hover:underline">{b.subject}</Link> <span className="text-[12px] text-muted">· {b.decision_body ?? "orgaan nog te bepalen"}</span></li>)}</ul>
            : <p className="text-sm text-muted">Geen openstaande besluiten.</p>}

          <H n={8} t="Focus voor de komende periode" />
          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div><h3 className="mb-1 text-[13px] font-semibold text-muted">Eerstvolgende projecten (Next)</h3>
              <ul className="space-y-1">{next.map((p) => <li key={p.id} className="flex items-center gap-2"><Priority value={p.priority} /><Link href={`/projecten/detail?id=${p.id}`} className="hover:underline">{p.name}</Link></li>)}
                {next.length === 0 && <li className="text-muted">Geen.</li>}</ul></div>
            <div><h3 className="mb-1 text-[13px] font-semibold text-muted">Mijlpalen komende 90 dagen</h3>
              <ul className="space-y-1">{d.upcoming.map((u) => <li key={u.id}><NextMilestone m={{ title: u.title, due_date: u.due_date }} /> <span className="text-[12px] text-muted">· {u.project_name}</span></li>)}
                {d.upcoming.length === 0 && <li className="text-muted">Geen mijlpalen gepland.</li>}</ul></div>
          </div>
        </article>
      </>
    );
  }} />;
}
