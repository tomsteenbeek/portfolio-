/** Gedeelde domeinwaarden (gelijk aan de CHECK-constraints in de database). */

export const TOPIC_STATUSES = ["Te valideren", "In beoordeling", "Gevalideerd", "Niet relevant", "Samengevoegd", "Gesplitst", "Omgezet naar project"] as const;

export const WORK_TYPES = ["Regulier beheer", "Wettelijke verplichting", "Risicobeheersing", "Randvoorwaardelijk", "Optimalisatie", "Innovatie"] as const;

export const SOURCE_TYPES = ["Medewerkersinput", "Managementvoorstel", "Wettelijke verplichting", "Externe ontwikkeling", "Directiebesluit", "Overige bron", "Nog te valideren"] as const;

export const PROJECT_STATUSES = ["Idee", "Te onderzoeken", "In voorbereiding", "Ter besluitvorming", "Goedgekeurd", "Gepland", "In uitvoering",
  "Geblokkeerd", "Gepauzeerd", "Afgerond", "Geannuleerd"] as const;

export const RAG = ["groen", "oranje", "rood"] as const;
export const RAG_DIMENSIONS = [
  { key: "rag_time", label: "Tijd" },
  { key: "rag_money", label: "Geld" },
  { key: "rag_scope", label: "Scope" },
  { key: "rag_quality", label: "Kwaliteit" },
  { key: "rag_capacity", label: "Capaciteit" },
  { key: "rag_risk", label: "Risico" },
] as const;

export const PROGRAM_STATUSES = ["Concept", "Actief", "Gepauzeerd", "Afgerond", "Geannuleerd"] as const;
export const SESSION_STATUSES = ["Concept", "Open voor beoordeling", "Bespreking", "Afgerond"] as const;
export const ANNUAL_PLAN_STATUSES = ["Concept", "In bespreking", "Ter besluitvorming", "Vastgesteld", "In uitvoering", "Geëvalueerd"] as const;

export const RISK_CATEGORIES = ["Informatiebeveiliging", "Privacy", "Continuïteit", "Financieel", "Personeel", "Leveranciers", "Technisch",
  "Wet- en regelgeving", "Dienstverlening", "Reputatie"] as const;
export const RISK_STAGES = ["Signaal", "Gevalideerd", "Geaccepteerd", "Gesloten"] as const;
export const ESCALATION = ["Team", "Afdeling", "Directie", "Bestuur"] as const;

export const DECISION_BODIES = ["Teamleider", "MT", "Directie", "College van B&W", "Gemeenteraad", "Stuurgroep", "Overig"] as const;
export const DECISION_OUTCOMES = ["Openstaand", "Akkoord", "Akkoord met wijzigingen", "Uitgesteld", "Afgewezen", "Ingetrokken"] as const;

export const FREQUENCIES = ["Dagelijks", "Wekelijks", "Maandelijks", "Per kwartaal", "Halfjaarlijks", "Jaarlijks", "Doorlopend", "Ad hoc"] as const;
export const CRITICALITY = ["Laag", "Midden", "Hoog", "Kritiek"] as const;
export const POTENTIAL = ["Geen", "Beperkt", "Gemiddeld", "Groot"] as const;

export const MATURITY_LEVELS = [
  { level: 1, label: "Ad hoc", description: "Werk gebeurt incidenteel en persoonsafhankelijk; geen vaste afspraken." },
  { level: 2, label: "Reactief", description: "Er wordt gehandeld als er iets misgaat; beperkte documentatie." },
  { level: 3, label: "Gestandaardiseerd", description: "Processen en verantwoordelijkheden zijn beschreven en worden gevolgd." },
  { level: 4, label: "Beheerst", description: "Er wordt gestuurd op meetbare resultaten; risico's zijn beheerst." },
  { level: 5, label: "Geoptimaliseerd", description: "Continu verbeteren op basis van data; proactief en toekomstgericht." },
] as const;

export const DEEPDIVE_QUESTIONS = [
  { key: "q1", label: "Is dit onderwerp relevant voor onze gemeente?", hint: "Begin met 'Ja' of 'Nee' en licht kort toe." },
  { key: "q2", label: "Wat is de huidige situatie?" },
  { key: "q3", label: "Wat gaat goed?" },
  { key: "q4", label: "Welke knelpunten bestaan er?" },
  { key: "q5", label: "Wat is de gewenste situatie?" },
  { key: "q6", label: "Wat willen we eind 2027 hebben gerealiseerd?" },
  { key: "q7", label: "Wat willen we op langere termijn realiseren?" },
  { key: "q8", label: "Welke concrete resultaten zijn nodig?" },
  { key: "q9", label: "Welke acties of projecten zijn nodig?" },
  { key: "q10", label: "Wat gebeurt er als we niets doen?" },
  { key: "q11", label: "Welke afhankelijkheden zijn er?" },
  { key: "q12", label: "Welke expertise is nodig?" },
  { key: "q13", label: "Hoeveel capaciteit is nodig?", hint: "Indicatie in uren of fte; vul het exacte getal in bij 'Benodigde capaciteit'." },
  { key: "q14", label: "Welke vakafdelingen moeten betrokken worden?" },
  { key: "q15", label: "Wie is eigenaar?" },
] as const;

/** Eigenaar van een onderwerp/KPI of trekker van een project: een teamlid of één van deze vaste keuzes. */
export const OWNER_NO_PERSON = "Geen persoon beschikbaar";
export const OWNER_NO_CAPACITY = "Geen capaciteit (nog niet toe te wijzen)";
export const OWNER_SPECIAL = [OWNER_NO_PERSON, OWNER_NO_CAPACITY] as const;
export const TEAM_KINDS = ["Vast", "Inhuur"] as const;
export const QUARTERS = ["q1", "q2", "q3", "q4"] as const;

/** Ambitieniveau 1–5 (waar staan we nu, waar willen we naartoe). */
export const AMBITION_LEVELS = [
  { level: 1, label: "Ad hoc", text: "Basis ontbreekt; werk gebeurt reactief en persoonsafhankelijk." },
  { level: 2, label: "In opbouw", text: "Eerste afspraken en middelen; nog niet structureel geborgd." },
  { level: 3, label: "Basis op orde", text: "Processen, rollen en middelen zijn vastgelegd en werken." },
  { level: 4, label: "Sturend", text: "Er wordt gestuurd op resultaten en continu verbeterd." },
  { level: 5, label: "Voorlopend", text: "Vernieuwend en wendbaar; anderen leren van ons." },
] as const;

export const GOAL_KINDS = ["Strategisch", "Team & ontwikkeling"] as const;
/** Status van een operationeel tussenresultaat (synchroon met CHECK in 0014). Functie staat uit beeld; tabel en gegevens blijven bewaard. */
export const STEP_STATUSES = ["Niet gestart", "In uitvoering", "Afgerond"] as const;
export const GOAL_STATUSES = ["Concept", "Vastgesteld", "Op koers", "Aandacht nodig", "Behaald", "Niet behaald"] as const;
export const GOAL_DUE = ["2027-Q1", "2027-Q2", "2027-Q3", "2027-Q4", "2027", "2028", "Doorlopend"] as const;
export const PLAN_QUARTERS = ["2027-Q1", "2027-Q2", "2027-Q3", "2027-Q4", "2028 of later"] as const;
export const REF_SOURCES = ["A3-jaarplan", "M&I-rapport", "Medewerkersinput"] as const;
export const KPI_AGREEMENT = ["Concept", "In overleg", "Vastgesteld"] as const;

/** Centraal portfolio: prioriteit, uitvoeringsstatus en gezondheid zijn drie afzonderlijke eigenschappen. */
export const PRIORITIES = ["Now", "Next", "Later", "On hold", "Afgerond", "Niet uitvoeren"] as const;
export const PRIORITY_INFO: Record<string, string> = {
  Now: "Hier wordt aan gewerkt; capaciteit is beschikbaar gesteld.",
  Next: "Geprioriteerd als eerstvolgende, nog niet gestart.",
  Later: "Relevant, maar nog geen capaciteit of planning.",
  "On hold": "Tijdelijk gepauzeerd.",
  Afgerond: "Het beoogde resultaat is gerealiseerd.",
  "Niet uitvoeren": "Bewust besloten dit niet te doen.",
};
export const HEALTH = ["groen", "oranje", "rood", "grijs"] as const;
export const HEALTH_LABEL: Record<string, string> = { groen: "Op koers", oranje: "Aandacht vereist", rood: "Bijsturing of besluit nodig", grijs: "Nog niet beoordeeld" };
export const RIT_TYPES = ["Run", "Improve", "Transform"] as const;
export const WORK_TYPE_INFO: Record<string, string> = {
  Run: "Regulier beheer, continuïteit, ondersteuning en onderhoud.",
  Improve: "Verbeteren van bestaande processen, dienstverlening en systemen.",
  Transform: "Strategische vernieuwing, digitalisering, data & AI en organisatieverandering.",
};
export const OBJECTIVE_DUE = ["2027-Q1", "2027-Q2", "2027-Q3", "2027-Q4", "2027", "2028", "2029", "Doorlopend"] as const;
