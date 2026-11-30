"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { contributions, listGoals, listTeams } from "@/server/queries/goals";
import { listTeam } from "@/server/queries/team";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { PillarChip } from "@/components/strategy/chips";

/** Matrix doelstellingen × medewerkers: wie kan (●) en wie wil (○) bijdragen. */
export default function ContributionsPage() {
  return <AsyncPage render={async (sp) => {
    const d = await db(async (x) => {
      const [goals, team, teams, mg] = await Promise.all([listGoals(x), listTeam(x), listTeams(x), contributions(x)]);
      return { goals, team: team.filter((m) => m.is_active), teams, mg };
    });
    const teamFilter = sp.get("team");
    const members = d.team.filter((m) => !teamFilter || m.team_code === teamFilter)
      .sort((a, b) => (d.teams.findIndex((t) => t.id === a.team_id) + 1 || 99) - (d.teams.findIndex((t) => t.id === b.team_id) + 1 || 99) || a.name.localeCompare(b.name, "nl"));
    const cell = new Map(d.mg.map((c) => [`${c.goal_id}:${c.member_id}`, c]));
    const gaps = d.goals.filter((g) => !d.mg.some((c) => c.goal_id === g.id));
    const willing = d.goals.filter((g) => d.mg.some((c) => c.goal_id === g.id && c.wants && !c.can));
    const initials = (n: string) => n.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
    return (
      <>
        <PageHeader title="Bijdragen: kan & wil" crumbs={[{ label: "Mensen" }, { label: "Bijdragen" }]}
          description="Wie kan (kennis/ervaring) en wie wil (interesse/ontwikkelwens) bijdragen aan welke doelstelling. Vul aan per doelstelling of per medewerker." />
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card"><div className="text-[12px] text-muted">Doelstellingen zonder bijdrager</div><div className="num text-[22px] font-semibold">{gaps.length}</div><div className="text-[12px] text-muted">van {d.goals.length}</div></div>
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card"><div className="text-[12px] text-muted">Wil, maar kan nog niet</div><div className="num text-[22px] font-semibold">{willing.length}</div><div className="text-[12px] text-muted">doelstellingen met een ontwikkelkans</div></div>
          <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card"><div className="text-[12px] text-muted">Aangegeven bijdragen</div><div className="num text-[22px] font-semibold">{d.mg.length}</div><div className="text-[12px] text-muted">door {new Set(d.mg.map((c) => c.member_id)).size} medewerkers</div></div>
        </div>
        <nav aria-label="Filter op team" className="mb-3 flex flex-wrap gap-1.5 text-[13px]">
          <Link href="/bijdragen" className={`rounded-full border px-3 py-1 ${!teamFilter ? "border-ink font-semibold" : "border-line"}`}>Alle teams</Link>
          {d.teams.map((t) => <Link key={t.id} href={`/bijdragen?team=${t.code}`} className={`rounded-full border px-3 py-1 ${teamFilter === t.code ? "border-ink font-semibold" : "border-line"}`}>{t.name}</Link>)}
        </nav>
        <Card>
          <CardHeader title="Matrix" description="● kan · ○ wil · ◉ kan én wil. Klik op een naam of doelstelling om aan te passen." />
          <div className="overflow-x-auto pb-2">
            <table className="text-[12px]"><caption className="sr-only">Bijdragen per doelstelling en medewerker</caption>
              <thead><tr>
                <th className="sticky left-0 z-10 min-w-[18rem] bg-surface px-4 py-2 text-left font-medium text-muted">Doelstelling</th>
                {members.map((m) => (
                  <th key={m.id} scope="col" className="h-28 w-8 px-0 align-bottom font-medium">
                    <Link href={`/team/detail?id=${m.id}`} title={`${m.name}${m.team_name ? ` – ${m.team_name}` : ""}`} className="mx-auto block w-6 whitespace-nowrap text-muted hover:text-primary" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
                      {m.name}
                    </Link>
                    <span className="sr-only">{initials(m.name)}</span>
                  </th>))}
              </tr></thead>
              <tbody>{d.goals.map((g) => (
                <tr key={g.id} className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-surface px-4 py-1 text-left font-normal">
                    <span className="flex items-center gap-1.5">{g.pillar_number ? <PillarChip n={g.pillar_number} link={false} /> : <span className="inline-block h-5 w-5" />}
                      <Link href={`/doelen/detail?id=${g.id}`} className="line-clamp-1 hover:text-primary hover:underline" title={g.title}><span className="num text-muted">{g.number}</span> {g.title}</Link></span>
                  </th>
                  {members.map((m) => {
                    const c = cell.get(`${g.id}:${m.id}`);
                    const sym = c ? (c.can && c.wants ? "◉" : c.can ? "●" : "○") : "";
                    const label = c ? `${m.name}: ${c.can && c.wants ? "kan en wil" : c.can ? "kan" : "wil"}` : undefined;
                    return <td key={m.id} className="w-8 text-center text-[14px]" style={{ color: c?.can ? "var(--nav-strategy)" : "var(--nav-goals)" }} title={label} aria-label={label}>{sym}</td>;
                  })}
                </tr>))}</tbody>
            </table>
          </div>
        </Card>
      </>
    );
  }} />;
}
