"use client";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listTeams } from "@/server/queries/goals";
import { lookups } from "@/server/queries/topics";
import { PageHeader } from "@/components/ui/page-header";
import { PlanningBoard, type PlanTopic } from "@/components/planning/board";

export default function PlanningPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => {
      const [topics, teams, lk] = await Promise.all([
        x.query<PlanTopic>(
          `select t.id, t.code, t.title, p.number as pillar_number, tm.code as team_code, tm.name as team_name, t.owner_name, t.planned_quarter, t.sort_order,
                  (select count(*) from goals g where g.archived_at is null and (g.topic_id = t.id or exists (select 1 from goal_topics gt where gt.goal_id = g.id and gt.topic_id = t.id)))::int as goal_count
             from topics t join pillars p on p.id = t.pillar_id left join teams tm on tm.id = t.team_id
            where t.archived_at is null and t.status not in ('Samengevoegd','Gesplitst')`),
        listTeams(x), lookups(x),
      ]);
      return { topics, teams, lk };
    });
    return (
      <>
        <PageHeader title="Planning per kwartaal" crumbs={[{ label: "Doelen & sturing" }, { label: "Planning" }]}
          description="Schuif onderwerpen naar het kwartaal waarin we ermee aan de slag gaan. Zo wordt zichtbaar wat in 2027 wanneer aandacht krijgt." />
        <PlanningBoard topics={d.topics} teams={d.teams} pillars={d.lk.pillars} />
      </>
    );
  }} />;
}
