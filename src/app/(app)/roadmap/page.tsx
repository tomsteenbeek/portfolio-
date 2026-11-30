"use client";
import Link from "next/link";
import { AsyncPage } from "@/components/async-page";
import { db } from "@/lib/auth/current-user";
import { listPortfolio } from "@/server/queries/portfolio";
import { PageHeader } from "@/components/ui/page-header";
import { PrintButton } from "@/components/common/print-button";
import { RoadmapView } from "@/components/portfolio/roadmap-view";

export default function RoadmapPage() {
  return <AsyncPage render={async () => {
    const d = await db(async (x) => {
      const [rows, milestones, deps] = await Promise.all([
        listPortfolio(x),
        x.query<{ project_id: string; title: string; due_date: string; status: string }>(`select project_id, title, due_date, status from milestones where project_id is not null`),
        x.query<{ from_name: string; to_name: string; from_id: string; to_id: string }>(
          `select a.name as from_name, b.name as to_name, a.id as from_id, b.id as to_id from project_dependencies d join projects a on a.id = d.project_id join projects b on b.id = d.depends_on_project_id
            where a.archived_at is null and b.archived_at is null`),
      ]);
      return { rows, milestones, deps };
    });
    return (
      <>
        <PageHeader title="Roadmap" description="Wat gebeurt er wanneer, wat loopt tegelijk en welke resultaten verwachten we per kwartaal. Alleen projecten en mijlpalen; taken staan in Planner."
          actions={<><PrintButton /><Link href="/roadmap/bewerken" className="text-[13px] text-primary hover:underline">Planning aanpassen</Link></>} />
        <RoadmapView rows={d.rows} milestones={d.milestones} deps={d.deps} />
      </>
    );
  }} />;
}
