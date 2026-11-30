"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { CapacityForm } from "@/components/portfolio/capacity-form";
import { RIT_TYPES, WORK_TYPE_INFO } from "@/lib/domain";
import { fmtNumber } from "@/lib/format";

const YEAR = 2027;
const nf = (v: number | null | undefined) => (v === null || v === undefined ? "?" : fmtNumber(Number(v)));

/** Capaciteit: formatie en bezetting op teamniveau, geraamde inzet per kwartaal en verdeling Run/Improve/Transform. Geen gegevens per persoon. */
export default function CapacityPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => {
      const [teams, est, positions, projects] = await Promise.all([
        x.query<{ id: string; code: string; name: string; wip_limit: number | null; vast: number; inhuur: number }>(
          `select t.id, t.code, t.name, t.wip_limit,
                  (select count(*) from team_members m where m.team_id = t.id and m.is_active and m.kind = 'Vast')::int as vast,
                  (select count(*) from team_members m where m.team_id = t.id and m.is_active and m.kind = 'Inhuur')::int as inhuur
             from teams t order by t.sort_order`),
        x.query<{ team_id: string; quarter: number; work_type: string; available_fte: number | null; required_fte: number | null }>(
          `select team_id, quarter, work_type, available_fte, required_fte from capacity_estimates where year = $1`, [YEAR]),
        x.one<{ formatie: number | null; bezet: number | null; vacature: number | null; intern: number | null; extern: number | null; n: number }>(
          `select sum(fte) as formatie, sum(coalesce(occupied_fte, case when occupancy = 'Bezet' then fte end)) as bezet,
                  sum(case when occupancy = 'Vacature' then fte end) as vacature,
                  sum(case when kind = 'Vastgestelde formatie' then fte end) as intern, sum(case when kind <> 'Vastgestelde formatie' then fte end) as extern,
                  count(*)::int as n from staffing_positions where archived_at is null`),
        x.query<{ team_id: string | null; priority: string | null; work_type: string | null }>(
          `select team_id, priority, work_type from projects where archived_at is null and priority in ('Now','Next')`),
      ]);
      return { teams, est, positions, projects };
    });
    const sum = (rows: typeof d.est, k: "available_fte" | "required_fte") => rows.some((r) => r[k] != null) ? rows.reduce((a, r) => a + Number(r[k] ?? 0), 0) : null;
    const byType = RIT_TYPES.map((t) => ({ t, avail: sum(d.est.filter((e) => e.work_type === t), "available_fte"), req: sum(d.est.filter((e) => e.work_type === t), "required_fte"),
      projects: d.projects.filter((p) => p.work_type === t && p.priority === "Now").length }));
    const totalAvail = byType.reduce((a, b) => a + (b.avail ?? 0), 0);
    const knownTypes = byType.filter((b) => b.avail != null).length;
    const unclassified = d.projects.filter((p) => !p.work_type && p.priority === "Now").length;
    const pos = d.positions;
    return (
      <>
        <PageHeader title="Capaciteit" description="Formatie, bezetting en geraamde inzet op teamniveau. Onbekend blijft onbekend: er worden geen aantallen of percentages aangenomen."
          actions={<Dialog trigger="Raming invoeren" triggerVariant="primary" title={`Capaciteitsraming ${YEAR}`} wide><CapacityForm teams={d.teams} year={YEAR} /></Dialog>} />

        <section aria-label="Formatie" className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[["Formatie (fte)", pos?.formatie], ["Bezet (fte)", pos?.bezet], ["Vacatureruimte (fte)", pos?.vacature], ["Intern (fte)", pos?.intern], ["Extern / inhuur (fte)", pos?.extern]].map(([l, v]) => (
            <div key={l as string} className="rounded-lg border border-line bg-surface px-4 py-3"><div className="text-[12px] text-muted">{l}</div>
              <div className="num text-[22px] font-semibold">{v == null ? <span className="text-[15px] font-medium text-subtle">Onbekend</span> : fmtNumber(Number(v))}</div></div>
          ))}
        </section>
        {(!pos || pos.n === 0) && <p className="-mt-4 mb-6 text-[12px] text-muted">De formatieplaatsen (fte, bezetting) zijn nog niet ingevoerd. Dit gebeurt in de afgeschermde beheeromgeving, zonder salarisgegevens.</p>}

        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <Card><CardHeader title={`Verdeling Run / Improve / Transform ${YEAR}`} description="Op basis van geraamde beschikbare fte" />
            <CardBody>
              {knownTypes === 0 ? <p className="text-sm text-muted">Nog geen ramingen ingevoerd. Zonder raming tonen we geen verdeling.</p> : (
                <>
                  <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded" role="img" aria-label={byType.map((b) => `${b.t} ${nf(b.avail)} fte`).join(", ")}>
                    {byType.filter((b) => b.avail).map((b, i) => <span key={b.t} style={{ width: `${((b.avail ?? 0) / totalAvail) * 100}%`, background: ["var(--chart-grid)", "var(--chart-1)", "var(--nav-goals)"][i] }} title={`${b.t}: ${nf(b.avail)} fte`} />)}
                  </div>
                  {knownTypes < 3 && <p className="mt-1 text-[12px] text-warn">Niet voor alle soorten werk is een raming ingevoerd; de verdeling is onvolledig.</p>}
                </>
              )}
              <table className="mt-3 w-full text-[13px]"><caption className="sr-only">Capaciteit per soort werk</caption>
                <thead className="text-left text-[12px] text-muted"><tr><th className="py-1 font-medium">Soort</th><th className="font-medium">Beschikbaar</th><th className="font-medium">Benodigd</th><th className="font-medium">Actieve projecten</th></tr></thead>
                <tbody>{byType.map((b) => (
                  <tr key={b.t} className="border-t border-line" title={WORK_TYPE_INFO[b.t]}><td className="py-1.5 font-medium">{b.t}</td><td className="num">{nf(b.avail)}</td>
                    <td className={`num ${b.avail != null && b.req != null && b.req > b.avail ? "font-medium text-bad" : ""}`}>{nf(b.req)}</td><td className="num">{b.projects}</td></tr>))}</tbody>
              </table>
              {unclassified > 0 && <p className="mt-2 text-[12px] text-muted">{unclassified} actieve projecten zijn nog niet als Run, Improve of Transform ingedeeld.</p>}
            </CardBody>
          </Card>
          <Card><CardHeader title="Per team" description="Teamleden, actieve projecten en geraamde fte per kwartaal (beschikbaar / benodigd)" />
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]"><caption className="sr-only">Capaciteit per team</caption>
                <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr><th className="px-4 py-2 font-medium">Team</th><th className="px-2 py-2 font-medium">Mensen</th><th className="px-2 py-2 font-medium">Actief</th>
                  {[1, 2, 3, 4].map((q) => <th key={q} className="px-2 py-2 font-medium">Q{q}</th>)}</tr></thead>
                <tbody>{d.teams.map((t) => {
                  const now = d.projects.filter((p) => p.team_id === t.id && p.priority === "Now").length;
                  const over = t.wip_limit != null && now > t.wip_limit;
                  return (
                    <tr key={t.id} className="border-t border-line">
                      <td className="px-4 py-2"><Link href={`/teams/detail?team=${t.code}`} className="hover:underline">{t.name}</Link></td>
                      <td className="num px-2 py-2 text-muted">{t.vast + t.inhuur} <span className="text-[11px]">({t.inhuur} inhuur)</span></td>
                      <td className={`num px-2 py-2 ${over ? "font-medium text-bad" : ""}`}>{now}{t.wip_limit != null ? ` / ${t.wip_limit}` : ""}{over ? " · te veel" : ""}</td>
                      {[1, 2, 3, 4].map((q) => {
                        const rows = d.est.filter((e) => e.team_id === t.id && e.quarter === q);
                        const a = sum(rows, "available_fte"), r = sum(rows, "required_fte");
                        return <td key={q} className={`num px-2 py-2 ${a != null && r != null && r > a ? "font-medium text-bad" : "text-muted"}`}>{rows.length ? `${nf(a)} / ${nf(r)}` : "–"}</td>;
                      })}
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
            <p className="px-5 py-2 text-[12px] text-muted">Rood = meer nodig dan beschikbaar of meer actieve projecten dan het afgesproken maximum (in te stellen per team).</p>
          </Card>
        </div>
      </>
    );
  }} />;
}
