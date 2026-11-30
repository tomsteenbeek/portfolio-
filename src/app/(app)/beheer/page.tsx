"use client";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { iconFor } from "@/components/layout/sidebar";

const SECTIONS: { title: string; items: [string, string, string, string][] }[] = [
  { title: "Jaarplan", items: [
    ["/jaarplan", "CalendarRange", "Kwartaalresultaten", "Toevoegen, status bijwerken, doorschuiven, focus vaststellen, behaald registreren; volgend jaarplan aanmaken"],
    ["/strategie", "Landmark", "Pijlers en doelstellingen", "Ambitie en doelstellingen per pijler (Bewerken op de pijler- of doelstellingpagina)"],
    ["/teamontwikkeling", "Sprout", "Ontwikkelthema's", "Teamambitie, thema's en hun doelstellingen beheren"],
  ] },
  { title: "Verdieping", items: [
    ["/onderwerpen", "Table2", "Onderwerpen", "De 122 onderwerpen: eigenaar, team, doelstelling; bulkacties"],
    ["/doelen", "Goal", "Meetbare resultaten", "Indicatoren en streefwaarden (achtergrond bij doelstellingen)"],
    ["/bronnen", "FileText", "A3-jaarplan en M&I", "Bronitems beheren en koppelen"],
    ["/ambitie", "TrendingUp", "Ambitieniveaus", "Van → naar per pijler"],
    ["/kpis", "Target", "KPI's", "KPI's opstellen, afstemmen en metingen vastleggen"],
  ] },
  { title: "Organisatie (afgeschermd houden)", items: [
    ["/team", "Users", "Medewerkers", "Teamleden, team en functie"],
    ["/bijdragen", "HandHeart", "Bijdragen: kan en wil", "Per medewerker en doelstelling"],
    ["/capaciteit", "Gauge", "Formatie en capaciteit", "Formatie, bezetting en geraamde inzet per team"],
  ] },
  { title: "Archief", items: [
    ["/projecten", "Archive", "Projecten (archief)", "Projecten en taken staan in Microsoft Planner. Eerder vastgelegde projecten en Planner-links blijven hier bewaard."],
    ["/risicos", "ShieldAlert", "Risico's", "Risicoregister"],
    ["/besluiten", "Gavel", "Besluiten", "Besluitenregister"],
  ] },
];

/** Beheeromgeving: alle invoer en onderhoud op één plek, gescheiden van de gebruikersschermen. */
export default function AdminPage() {
  return (
    <div>
      <PageHeader title="Beheeromgeving" description="Hier wordt de informatie onderhouden. Het dagelijks bijwerken van resultaten gebeurt direct in het jaarplan: klik op een resultaat." />
      <div className="mb-6 flex gap-3 rounded-lg border border-[var(--own-capacity)] bg-warn-bg p-4 text-[13px] text-warn" role="note">
        <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden />
        <p><strong>Nog zonder login.</strong> Iedereen met de link kan deze gegevens lezen en wijzigen, ook de gevoelige onderdelen (medewerkers, bijdragen). Gebruikers en autorisaties
          (lezer, bewerker, beheerder) kunnen pas worden beheerd zodra inloggen is ingericht; zie het herontwerpdocument, sectie Beveiliging.</p>
      </div>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mb-6" aria-labelledby={`b-${s.title}`}>
          <h2 id={`b-${s.title}`} className="mb-2 text-[15px] font-semibold">{s.title}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {s.items.map(([href, icon, title, text]) => {
              const Icon = iconFor(icon);
              return (
                <li key={href}><Link href={href} className="flex h-full items-start gap-3 rounded-lg border border-line bg-surface p-3 hover:border-line-strong">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
                  <span><span className="block font-medium">{title}</span><span className="block text-[13px] text-muted">{text}</span></span>
                </Link></li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
