"use client";
import Link from "next/link";
import { AsyncPage, notFound } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listGoals, listTeams } from "@/server/queries/goals";
import { listTeam } from "@/server/queries/team";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/badge";
import { MemberForm } from "@/components/team/member-form";
import { MemberGoals } from "@/components/goals/member-goals";
import { PillarChip, TeamChip } from "@/components/strategy/chips";

export default function MemberPage() {
  return <AsyncPage render={async (sp) => {
    const id = sp.get("id");
    if (!id) notFound();
    const d = await db(async (x) => {
      const [team, teams, goals, mine, topics, projects] = await Promise.all([
        listTeam(x), listTeams(x), listGoals(x),
        x.query<{ goal_id: string; can: boolean; wants: boolean; note: string | null }>(`select goal_id, can, wants, note from member_goals where member_id = $1`, [id]),
        x.query<{ id: string; code: string; title: string; pillar_number: number }>(
          `select t.id, t.code, t.title, p.number as pillar_number from topics t join pillars p on p.id = t.pillar_id
            where t.owner_name = (select name from team_members where id = $1) and t.archived_at is null order by string_to_array(t.code,'.')::int[]`, [id]),
        x.query<{ id: string; name: string; status: string; pillar_number: number }>(
          `select j.id, j.name, j.status, p.number as pillar_number from projects j join pillars p on p.id = j.primary_pillar_id
            where j.lead_name = (select name from team_members where id = $1) and j.archived_at is null order by (j.status in ('Afgerond','Geannuleerd')), j.name`, [id]),
      ]);
      return { m: team.find((m) => m.id === id), teams, goals, mine, topics, projects };
    });
    if (!d.m) notFound();
    const m = d.m!;
    return (
      <>
        <PageHeader title={m.name} description={m.function_title ?? undefined} crumbs={[{ label: "Medewerkers", href: "/team" }, { label: m.name }]}
          meta={<><TeamChip name={m.team_name} code={m.team_code} icon={m.team_icon} />{m.kind === "Inhuur" && <span className="text-[13px] text-muted">Inhuur</span>}</>}
          actions={<Dialog trigger="Bewerken" title={`${m.name} bewerken`} wide><MemberForm m={m} teams={d.teams} /></Dialog>} />
        <Card>
          <CardHeader title="Aan welke doelstellingen kan en wil ik bijdragen?" description="Gebruik dit als input voor taakverdeling en het POP-gesprek. Kan = kennis/ervaring, wil = interesse/ontwikkelwens." />
          <MemberGoals memberId={m.id} goals={d.goals} mine={d.mine} />
        </Card>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card><CardHeader title={`Eigenaar van onderwerpen (${d.topics.length})`} />
            <ul className="divide-y divide-line text-sm">{d.topics.map((t) => (
              <li key={t.id} className="flex items-center gap-2 px-5 py-2"><PillarChip n={t.pillar_number} /><Link href={`/onderwerpen/detail?id=${t.id}`} className="hover:underline"><span className="num text-muted">{t.code}</span> {t.title}</Link></li>))}
              {d.topics.length === 0 && <li className="px-5 py-3 text-muted">Geen</li>}</ul>
          </Card>
          <Card><CardHeader title={`Trekker van projecten (${d.projects.length})`} />
            <ul className="divide-y divide-line text-sm">{d.projects.map((p) => (
              <li key={p.id} className="flex items-center gap-2 px-5 py-2"><PillarChip n={p.pillar_number} /><Link href={`/projecten/detail?id=${p.id}`} className="flex-1 hover:underline">{p.name}</Link><StatusBadge status={p.status} /></li>))}
              {d.projects.length === 0 && <li className="px-5 py-3 text-muted">Geen</li>}</ul>
          </Card>
        </div>
      </>
    );
  }} />;
}
