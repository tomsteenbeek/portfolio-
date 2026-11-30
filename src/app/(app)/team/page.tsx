"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listTeam } from "@/server/queries/team";
import { listTeams } from "@/server/queries/goals";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { MemberForm, ToggleActive } from "@/components/team/member-form";
import { TeamChip } from "@/components/strategy/chips";
import { OWNER_NO_CAPACITY, OWNER_NO_PERSON } from "@/lib/domain";

export default function MembersPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => {
      const [team, teams, special] = await Promise.all([
        listTeam(x), listTeams(x),
        x.one<{ cap: number; none: number; open: number }>(
          `select count(*) filter (where owner_name = $2)::int as cap, count(*) filter (where owner_name = $1)::int as none,
                  count(*) filter (where coalesce(owner_name,'') = '')::int as open
             from topics where archived_at is null and status not in ('Samengevoegd','Gesplitst')`, [OWNER_NO_PERSON, OWNER_NO_CAPACITY]),
      ]);
      return { team, teams, special };
    });
    const groups = [
      ...d.teams.map((t) => ({ key: t.code, title: t.name, team: t, rows: d.team.filter((m) => m.is_active && m.team_id === t.id) })),
      { key: "geen", title: "Nog geen team", team: null, rows: d.team.filter((m) => m.is_active && !m.team_id) },
      { key: "inactief", title: "Inactief", team: null, rows: d.team.filter((m) => !m.is_active) },
    ].filter((g) => g.rows.length);
    const max = Math.max(1, ...d.team.map((m) => m.topics));
    return (
      <>
        <PageHeader title="Medewerkers" crumbs={[{ label: "Mensen" }, { label: "Medewerkers" }]}
          description="Teamleden per team: eigenaar van onderwerpen, trekker van projecten en waar zij aan kunnen en willen bijdragen."
          actions={<Dialog trigger="Medewerker toevoegen" triggerVariant="primary" title="Medewerker toevoegen" wide><MemberForm teams={d.teams} /></Dialog>} />
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          {[{ l: OWNER_NO_CAPACITY, n: d.special?.cap ?? 0 }, { l: OWNER_NO_PERSON, n: d.special?.none ?? 0 }, { l: "Eigenaar nog niet bepaald", n: d.special?.open ?? 0 }].map((x) => (
            <Link key={x.l} href="/onderwerpen" className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card hover:border-line-strong">
              <div className="text-[12px] text-muted">{x.l}</div><div className="num text-[22px] font-semibold">{x.n}</div><div className="text-[12px] text-muted">onderwerpen</div>
            </Link>
          ))}
        </div>
        {d.team.length === 0 ? <Card><EmptyState title="Nog geen medewerkers" description="Voeg medewerkers toe; daarna kun je ze kiezen als eigenaar of trekker." /></Card> :
          groups.map((g) => (
            <Card key={g.key} className="mb-4">
              <CardHeader title={<span className="inline-flex items-center gap-2">{g.team ? <TeamChip name={g.title} code={g.team.code} icon={g.team.icon} /> : g.title} <span className="num text-[13px] font-normal text-muted">({g.rows.length})</span></span>} />
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]"><caption className="sr-only">{g.title}</caption>
                  <thead className="bg-surface-muted text-left text-[12px] text-muted"><tr>
                    <th className="px-4 py-2 font-medium">Naam</th><th className="px-4 py-2 font-medium">Functie / rol</th>
                    <th className="w-56 px-4 py-2 font-medium">Eigenaar van onderwerpen</th><th className="px-4 py-2 font-medium">Projecten</th>
                    <th className="px-4 py-2 font-medium" title="Doelstellingen waaraan iemand kan / wil bijdragen">Kan · wil</th><th className="px-4 py-2"><span className="sr-only">Acties</span></th></tr></thead>
                  <tbody>{g.rows.map((m) => (
                    <tr key={m.id} className="border-t border-line align-middle">
                      <td className="px-4 py-2 font-medium"><Link href={`/team/detail?id=${m.id}`} className="hover:text-primary hover:underline">{m.name}</Link>
                        {m.kind === "Inhuur" && <Badge className="ml-2">Inhuur</Badge>}</td>
                      <td className="px-4 py-2 text-muted">{m.function_title ?? "–"}</td>
                      <td className="px-4 py-2"><span className="flex items-center gap-2">
                        <span className="block h-2.5 w-32" aria-hidden><span className="block h-full rounded-r-[4px] bg-[var(--chart-1)]" style={{ width: `${(m.topics / max) * 100}%`, minWidth: m.topics ? 4 : 0 }} /></span>
                        <span className="num">{m.topics}</span></span></td>
                      <td className="num px-4 py-2">{m.projects}{m.projects_running ? <span className="text-muted"> ({m.projects_running} lopend)</span> : ""}</td>
                      <td className="num px-4 py-2">{m.can} · {m.wants}</td>
                      <td className="px-4 py-2 text-right whitespace-nowrap">
                        <Dialog trigger="Bewerken" triggerSize="sm" triggerVariant="ghost" title={`${m.name} bewerken`} wide><MemberForm m={m} teams={d.teams} /></Dialog>
                        <ToggleActive m={m} />
                      </td>
                    </tr>))}</tbody>
                </table>
              </div>
            </Card>
          ))}
      </>
    );
  }} />;
}
