/**
 * Initiële inhoud. Alleen gegevens uit de opdracht; geen fictieve
 * eigenaren, budgetten, capaciteit, prioriteiten of voortgang.
 */

export type SeedPillar = {
  number: number;
  title: string;
  shortTitle: string;
  objective: string;
  results: string[];
  topics: string[];
};

export const PILLARS: SeedPillar[] = [
  {
    number: 1,
    title: "Regie, organisatie en professionalisering",
    shortTitle: "Regie & organisatie",
    objective:
      "Een professioneel georganiseerd team dat richting geeft aan de digitale ontwikkeling van de gemeente, grip heeft op financiën, leveranciers, capaciteit en projecten en de organisatie strategisch adviseert.",
    results: [
      "Vastgestelde digitale meerjarenstrategie",
      "Toekomstbestendig formatieplan",
      "Integraal projectportfolio",
      "Actuele architectuur",
      "Professionele leveranciersregie",
      "Duidelijke rollen en verantwoordelijkheden",
      "Betrouwbare managementinformatie",
    ],
    topics: [
      "Digitale strategie en meerjarenvisie",
      "Formatie en organisatorische inrichting",
      "Financiële sturing en budgetbeheer",
      "Portfoliomanagement",
      "Projectmanagement en projectmethodiek",
      "Leveranciers- en contractmanagement",
      "Enterprise architectuur",
      "Governance en eigenaarschap",
      "Informatiemanagement en vraagsturing",
      "Teamontwikkeling en opleidingen",
      "Regionale samenwerking",
      "Managementrapportages",
      "Inkoop- en toetsingsproces voor digitale oplossingen",
    ],
  },
  {
    number: 2,
    title: "Informatiebeveiliging, privacy en continuïteit",
    shortTitle: "Security, privacy & continuïteit",
    objective:
      "Een digitaal weerbare gemeente die zorgvuldig omgaat met informatie en persoonsgegevens, risico's beheerst en haar kritische dienstverlening kan voortzetten of herstellen.",
    results: [
      "Aantoonbare beheersing van beveiligingsrisico's",
      "Actueel beveiligingsprogramma",
      "Inzicht in kritische gemeentelijke processen",
      "Geteste continuïteits- en herstelplannen",
      "Professionele privacyprocessen",
      "Bestuurlijk bewustzijn",
      "Duidelijk onderscheid tussen onafhankelijk toezicht, advisering en operationele uitvoering",
    ],
    topics: [
      "BIO2",
      "NIS2 en Cyberbeveiligingswet",
      "ENSIA",
      "Information Security Management System (ISMS)",
      "Data Security Microsoft 365",
      "Security awareness en Guardey",
      "Bestuurlijke bewustwording",
      "Securitymonitoring",
      "Vulnerabilitymanagement",
      "Incidentrespons",
      "Bedrijfscontinuïteit en Business Impact Analysis",
      "Disaster recovery en back-ups",
      "Leverancierssecurity",
      "Privacy governance, AVG en Wpg",
      "DPIA's",
      "Privacyprocessen",
      "Privacy & security by design",
      "Autorisatiebeleid",
    ],
  },
  {
    number: 3,
    title: "Betrouwbare digitale basis",
    shortTitle: "Digitale basis",
    objective:
      "Een stabiele, betrouwbare, beheerbare en toekomstbestendige IT-omgeving die medewerkers optimaal ondersteunt.",
    results: [
      "Actueel inzicht in systemen en afhankelijkheden",
      "Professionele IT-beheerprocessen",
      "Minder incidenten",
      "Minder handmatige werkzaamheden",
      "Duidelijk eigenaarschap van applicaties",
      "Minder afhankelijkheid van individuele medewerkers en leveranciers",
    ],
    topics: [
      "Assetmanagement",
      "Configuratiemanagement en CMDB",
      "Applicatieportfolio",
      "Incidentmanagement",
      "Problemmanagement",
      "Changemanagement",
      "Servicedesk en ticketmanagement",
      "Netwerkinfrastructuur",
      "ICT-ruimten",
      "Certificaatbeheer",
      "Licentiebeheer",
      "Identity & Access Management",
      "Provisioning en HelloID",
      "Digitale werkplek en Microsoft 365",
      "Professionalisering functioneel beheer",
      "Kennisborging en achtervang",
      "Lifecyclemanagement",
      "Technische monitoring",
      "Applicatierationalisatie",
    ],
  },
  {
    number: 4,
    title: "Datagedreven werken en AI",
    shortTitle: "Data & AI",
    objective:
      "Een gemeente die data en kunstmatige intelligentie verantwoord inzet voor betere besluitvorming, dienstverlening, bedrijfsvoering en vermindering van administratieve werkdruk.",
    results: [
      "Betrouwbare gemeentelijke stuurinformatie",
      "Organisatiebreed gedragen datavisie",
      "Duidelijk data-eigenaarschap",
      "Veilige inzet van AI",
      "Aantoonbare resultaten vanuit AI-pilots",
      "Toekomstbestendige interne expertise",
    ],
    topics: [
      "Datavisie",
      "Data governance",
      "Dataplatform en architectuur",
      "Datakwaliteit",
      "Data-eigenaarschap",
      "Datacatalogus",
      "Business intelligence en dashboards",
      "Datagedreven besluitvorming",
      "Self-service analytics",
      "Datavaardigheid",
      "AI-visie en strategie",
      "AI-beleid",
      "AI-governance en AI-verordening",
      "Generatieve AI",
      "AI-pilots",
      "AI en procesautomatisering",
      "AI-geletterdheid",
      "AI-register",
      "AI binnen data-analyse",
      "Continuïteit en kennisborging datateam",
    ],
  },
  {
    number: 5,
    title: "Toekomstbestendig informatiebeheer",
    shortTitle: "Informatiebeheer",
    objective:
      "Gemeentelijke informatie is gedurende de volledige levenscyclus betrouwbaar, toegankelijk, vindbaar, duurzaam beschikbaar en rechtmatig beheerd.",
    results: [
      "Actueel informatiebeheerplan",
      "Inzicht in gemeentelijke informatie",
      "Betere vindbaarheid van documenten",
      "Betrouwbare digitale archivering",
      "Beheersing van bewaartermijnen",
      "Minder kwetsbaarheid binnen DIV",
      "Professionele digitale informatiehuishouding",
    ],
    topics: [
      "Informatiebeheerplan",
      "Archiefwet",
      "Digitale archivering",
      "E-depot",
      "Fysieke archieven",
      "Overdracht vergunningen aan het RHC",
      "Vernietiging en bewaartermijnen",
      "Archivering en retentie Microsoft 365",
      "Zaakgericht werken",
      "Toekomst JOIN",
      "Kwaliteitscontrole dossiers",
      "Digitaal samenwerken",
      "Informatiehuishouding en Woo",
      "Informatievaardigheden",
      "Continuïteit DIV",
    ],
  },
  {
    number: 6,
    title: "Digitale dienstverlening en procesoptimalisatie",
    shortTitle: "Dienstverlening & processen",
    objective:
      "Het verbeteren van dienstverlening aan inwoners, ondernemers en medewerkers door processen te vereenvoudigen, standaardiseren, digitaliseren en automatiseren.",
    results: [
      "Betere dienstverlening",
      "Minder administratieve werkzaamheden",
      "Minder dubbele gegevensinvoer",
      "Betere samenwerking met vakafdelingen",
      "Meetbare tijdwinst en kwaliteitsverbetering",
      "Duidelijke proceseigenaren",
    ],
    topics: [
      "Digitale dienstverlening",
      "Procesmanagement",
      "Procesoptimalisatie",
      "Digitale formulieren",
      "Formulieren automatisch koppelen aan JOIN",
      "Digitale Wmo-beschikkingen",
      "Digitale Jeugdbeschikkingen",
      "Integraties sociaal domein",
      "Digitaal klantportaal",
      "Common Ground",
      "Digitale toegankelijkheid",
      "Migratie OpenOnline naar PodiumD",
      "SelfGuide",
      "Privacyverzoeken via DigiD",
      "Digitale adoptie",
      "Meten van efficiency",
      "Workflowautomatisering",
    ],
  },
  {
    number: 7,
    title: "GEO en geo-informatie",
    shortTitle: "GEO",
    objective:
      "Een betrouwbare en toekomstbestendige geo-informatievoorziening die wettelijke registratietaken borgt, ruimtelijke opgaven ondersteunt en bijdraagt aan datagedreven besluitvorming en dienstverlening.",
    results: [
      "Betrouwbare wettelijke basisregistraties",
      "Efficiënte ketensamenwerking",
      "Beheersbare werkvoorraad",
      "Minder handmatige werkzaamheden",
      "Brede beschikbaarheid van geo-informatie",
      "Doorontwikkeling van Digital Twin op basis van concrete gebruikersbehoeften",
    ],
    topics: [
      "GEO-strategie en roadmap",
      "BAG",
      "BGT",
      "BRO",
      "Kwaliteit basisregistraties",
      "Samenwerkingsportaal BAG en BSGR",
      "Ketensamenwerking met onder andere BSGR en ODMH",
      "Integrale objectregistratie en Mercator",
      "Databeheer BOR",
      "Digital Twin",
      "Geo-analyses",
      "GEO en inwonersparticipatie",
      "Omgevingswet en DSO",
      "Regel- en planbeheer",
      "Tekenwerkzaamheden",
      "NLCS",
      "GEO-applicatielandschap",
      "GEO-dataontsluiting",
      "AI binnen GEO",
      "Capaciteit en kennisborging",
    ],
  },
];

export const DISCIPLINES: { code: string; name: string }[] = [
  { code: "MGT", name: "Management en regie" },
  { code: "IA", name: "Informatieadvies" },
  { code: "ARCH", name: "Architectuur" },
  { code: "ICT", name: "ICT-regie" },
  { code: "FB", name: "Functioneel beheer" },
  { code: "SEC", name: "Security" },
  { code: "PRIV", name: "Privacy" },
  { code: "DATA", name: "Data & AI" },
  { code: "DIV", name: "DIV" },
  { code: "GEO", name: "GEO" },
  { code: "PM", name: "Projectmanagement" },
  { code: "PROC", name: "Procesoptimalisatie" },
];

export const ROLES = [
  { code: "admin", name: "Administrator", description: "Technisch en functioneel beheer, gebruikers, configuratie en autorisaties." },
  { code: "teamleider", name: "Teamleider", description: "Integraal inzicht, prioriteiten vaststellen, jaarplan, capaciteit, besluiten en rapportages." },
  { code: "medewerker", name: "Medewerker", description: "Onderwerpen aanvullen, deepdives, prioriteiten beoordelen, opmerkingen." },
  { code: "projectleider", name: "Projectleider", description: "Eigen projecten beheren: planning, voortgang, risico's, acties en kosten." },
  { code: "management", name: "Management / Directie", description: "Inzage in strategische dashboards, portfolio, risico's en capaciteit; besluitvorming." },
] as const;

/** Uitsluitend fictieve gebruikers voor de ontwikkelomgeving. */
export const DEV_USERS = [
  { email: "team@voorbeeld.test", name: "Team Digitale Informatie", discipline: "MGT", roles: ["admin", "teamleider"] },
  { email: "beheerder@voorbeeld.test", name: "Alex Beheer (fictief)", discipline: "ICT", roles: ["admin"] },
  { email: "teamleider@voorbeeld.test", name: "Robin Teamleider (fictief)", discipline: "MGT", roles: ["teamleider"] },
  { email: "medewerker.security@voorbeeld.test", name: "Sam Security (fictief)", discipline: "SEC", roles: ["medewerker"] },
  { email: "medewerker.data@voorbeeld.test", name: "Dani Data (fictief)", discipline: "DATA", roles: ["medewerker"] },
  { email: "medewerker.geo@voorbeeld.test", name: "Jip Geo (fictief)", discipline: "GEO", roles: ["medewerker"] },
  { email: "medewerker.div@voorbeeld.test", name: "Noa Informatiebeheer (fictief)", discipline: "DIV", roles: ["medewerker"] },
  { email: "projectleider@voorbeeld.test", name: "Kim Projectleider (fictief)", discipline: "PM", roles: ["projectleider", "medewerker"] },
  { email: "directie@voorbeeld.test", name: "Lou Directie (fictief)", discipline: null, roles: ["management"] },
] as const;

/** Standaard gewogen prioriteringsmodel met per criterium een specifieke rubric (score 0..5). */
export const PRIORITY_CRITERIA = [
  {
    code: "WET",
    name: "Wet- en regelgeving",
    weight: 20,
    description: "Mate waarin het initiatief noodzakelijk is om aan wet- en regelgeving of normenkaders te voldoen.",
    rubric: [
      "Geen relatie met wet- of regelgeving.",
      "Indirecte relatie; draagt beperkt bij aan naleving.",
      "Ondersteunt naleving, maar zonder concrete verplichting.",
      "Concrete verplichting zonder harde termijn of sanctie.",
      "Wettelijke verplichting met termijn binnen 2 jaar.",
      "Wettelijke verplichting met harde deadline binnen 12 maanden of lopende non-compliance.",
    ],
  },
  {
    code: "RISICO",
    name: "Risico en continuïteit",
    weight: 25,
    description: "Mate waarin het initiatief een risico voor informatieveiligheid, privacy of continuïteit van dienstverlening beheerst.",
    rubric: [
      "Geen aantoonbaar risico bij niet uitvoeren.",
      "Beperkt risico; hinder voor enkele medewerkers.",
      "Merkbaar risico voor een afdeling of een niet-kritisch proces.",
      "Substantieel risico voor meerdere processen of gevoelige gegevens.",
      "Hoog risico voor kritische dienstverlening of grootschalig datalek.",
      "Acuut risico: uitval van kritische processen of incident is reëel en nabij.",
    ],
  },
  {
    code: "STRAT",
    name: "Strategische bijdrage",
    weight: 20,
    description: "Bijdrage aan het centrale thema 'van reactief beheer naar proactieve regie' en de strategische pijlers.",
    rubric: [
      "Geen bijdrage aan strategische doelen.",
      "Zeer beperkte, indirecte bijdrage.",
      "Bijdrage aan één doelstelling binnen één pijler.",
      "Duidelijke bijdrage aan meerdere doelstellingen.",
      "Sleutelinitiatief voor een pijler.",
      "Fundamenteel voor de strategie; meerdere pijlers zijn ervan afhankelijk.",
    ],
  },
  {
    code: "DIENST",
    name: "Dienstverlening",
    weight: 15,
    description: "Effect op dienstverlening aan inwoners, ondernemers en medewerkers.",
    rubric: [
      "Geen effect op dienstverlening.",
      "Klein effect voor een beperkte groep medewerkers.",
      "Merkbare verbetering voor een interne doelgroep.",
      "Merkbare verbetering voor inwoners of ondernemers in één domein.",
      "Grote verbetering voor meerdere domeinen of doelgroepen.",
      "Grote verbetering voor alle inwoners/ondernemers of herstel van een ernstig knelpunt.",
    ],
  },
  {
    code: "EFF",
    name: "Efficiency",
    weight: 10,
    description: "Besparing van tijd, handmatig werk of kosten.",
    rubric: [
      "Geen besparing of zelfs extra werk.",
      "Marginale besparing (< 40 uur per jaar).",
      "Beperkte besparing (40–200 uur per jaar).",
      "Merkbare besparing (200–500 uur per jaar) of minder dubbele invoer.",
      "Grote besparing (500–1.000 uur per jaar).",
      "Zeer grote besparing (> 1.000 uur per jaar) of structureel minder werkdruk in meerdere teams.",
    ],
  },
  {
    code: "RAND",
    name: "Randvoorwaardelijkheid",
    weight: 10,
    description: "Mate waarin andere initiatieven afhankelijk zijn van dit initiatief.",
    rubric: [
      "Geen andere initiatieven afhankelijk.",
      "Eén initiatief heeft er beperkt baat bij.",
      "Eén initiatief is er gedeeltelijk afhankelijk van.",
      "Meerdere initiatieven zijn er gedeeltelijk afhankelijk van.",
      "Meerdere initiatieven kunnen zonder dit niet starten.",
      "Fundament: een groot deel van het portfolio is ervan afhankelijk.",
    ],
  },
];

/** Configureerbare rekenaannames (alle waarden aanpasbaar in Beheer > Instellingen). */
export const DEFAULT_SETTINGS: Record<string, { value: unknown; description: string }> = {
  "capaciteit.aannames": {
    value: {
      uren_per_fte_per_jaar: 1872,
      vakantie_en_verlof_pct: 10.5,
      feestdagen_uren_per_fte: 57.6,
      verwachte_afwezigheid_pct: 4.5,
      overleg_pct: 8,
      opleiding_pct: 3,
      incidenten_onvoorzien_pct: 10,
      managementtaken_pct: 0,
    },
    description:
      "Aannames voor netto inzetbare capaciteit. Percentages worden berekend over contracturen; feestdagen in uren per FTE. Pas aan op basis van eigen HR-gegevens.",
  },
  "risico.matrix": {
    value: { laag_tot: 4, midden_tot: 9, hoog_tot: 16, labels: ["Laag", "Midden", "Hoog", "Zeer hoog"] },
    description: "Drempels 5×5-risicomatrix (kans × impact). Score ≤ laag_tot = Laag, enz.",
  },
  "haalbaarheid.drempel": { value: 50, description: "Grens tussen hoge en lage haalbaarheid in de matrix (0–100)." },
  "prioriteit.drempel_matrix": { value: 60, description: "Grens tussen hoge en lage prioriteit in de matrix (0–100)." },
  "jaarplan.actief_jaar": { value: 2027, description: "Jaar dat standaard wordt getoond in jaarplan en dashboard." },
  "roadmap.periode": { value: { van: 2027, tot: 2030 }, description: "Periode van de meerjarenroadmap." },
  "organisatie.naam": { value: "Gemeente Bodegraven-Reeuwijk", description: "Naam van de organisatie." },
  "organisatie.thema": {
    value: "Van reactief beheer naar proactieve regie – een betrouwbare digitale basis voor een toekomstbestendige gemeente.",
    description: "Centraal thema van het actieve jaar.",
  },
};

export const EXAMPLE_KPIS = [
  { name: "Percentage applicaties met vastgesteld eigenaarschap", unit: "%", pillar: 3, direction: "Hoger is beter" },
  { name: "Percentage kritische applicaties met achtervang", unit: "%", pillar: 3, direction: "Hoger is beter" },
  { name: "Aantal verlopen certificaten", unit: "aantal", pillar: 3, direction: "Lager is beter" },
  { name: "Percentage geteste herstelplannen", unit: "%", pillar: 2, direction: "Hoger is beter" },
  { name: "Percentage afgeronde beveiligingsmaatregelen", unit: "%", pillar: 2, direction: "Hoger is beter" },
  { name: "Aantal openstaande DPIA's", unit: "aantal", pillar: 2, direction: "Lager is beter" },
  { name: "Beschikbaarheid kritische systemen", unit: "%", pillar: 3, direction: "Hoger is beter" },
  { name: "Gerealiseerde tijdwinst vanuit automatisering", unit: "uur", pillar: 6, direction: "Hoger is beter" },
  { name: "Datakwaliteit", unit: "%", pillar: 4, direction: "Hoger is beter" },
  { name: "Kwaliteit van basisregistraties", unit: "%", pillar: 7, direction: "Hoger is beter" },
  { name: "Percentage projecten op schema", unit: "%", pillar: 1, direction: "Hoger is beter" },
] as const;

/** Voorbeeld-structurele werkzaamheden zonder urenschatting (onbekend tot ingevuld). */
export const EXAMPLE_RECURRING = [
  { name: "Functioneel beheer", pillar: 3, discipline: "FB" },
  { name: "Incidentafhandeling", pillar: 3, discipline: "ICT" },
  { name: "Applicatiebeheer", pillar: 3, discipline: "FB" },
  { name: "Securitymonitoring", pillar: 2, discipline: "SEC", legal: false },
  { name: "Privacywerkzaamheden", pillar: 2, discipline: "PRIV", legal: true },
  { name: "ENSIA-verantwoording", pillar: 2, discipline: "SEC", legal: true },
  { name: "BAG-beheer", pillar: 7, discipline: "GEO", legal: true },
  { name: "BGT-beheer", pillar: 7, discipline: "GEO", legal: true },
  { name: "Archiefbeheer", pillar: 5, discipline: "DIV", legal: true },
  { name: "Dataonderhoud", pillar: 4, discipline: "DATA" },
  { name: "Leveranciersmanagement", pillar: 1, discipline: "ICT" },
  { name: "Periodieke controles", pillar: 2, discipline: "SEC" },
  { name: "Onderhoudswerkzaamheden", pillar: 3, discipline: "ICT" },
];

export const EXAMPLE_SCENARIOS = [
  { name: "Huidige organisatie", description: "Vastgestelde formatie en feitelijke bezetting.", baseline: true },
  { name: "Minimale noodzakelijke bezetting", description: "Bezetting die nodig is om wettelijke taken en continuïteit te borgen." },
  { name: "Gewenste organisatie", description: "Organisatie om de ambities van het jaarplan te realiseren." },
  { name: "Ambitieuze toekomstorganisatie", description: "Organisatie voor de volledige meerjarenambitie." },
];

/** Teams binnen Digitale Informatie (indeling opdrachtgever, november 2026). Pijlers = waar het team vooral aan werkt. */
export const TEAMS: { code: string; name: string; icon: string; pillars: number[]; description: string }[] = [
  { code: "adviseurs-architectuur", name: "Adviseurs en architectuur", icon: "Compass", pillars: [1], description: "Informatieadvies, regie, architectuur, portfolio en leveranciersregie." },
  { code: "privacy-security", name: "Privacy & security", icon: "ShieldCheck", pillars: [2], description: "Informatiebeveiliging, privacy, ENSIA en continuïteit." },
  { code: "functioneel-beheer", name: "Functioneel beheer", icon: "AppWindow", pillars: [3, 6], description: "Applicaties, werkplek, koppelingen, formulieren en digitale dienstverlening." },
  { code: "data-ai", name: "Data en AI", icon: "BrainCircuit", pillars: [4], description: "Datagedreven werken, dataplatform, dashboards en AI." },
  { code: "div", name: "DIV", icon: "Archive", pillars: [5], description: "Documentaire informatievoorziening, archief en informatiebeheer." },
  { code: "geo", name: "GEO", icon: "Map", pillars: [7], description: "Basisregistraties, geo-informatie, tekenwerk en Digital Twin." },
];

/**
 * Strategische doelstellingen (niveau 3): 4 per pijler, met de onderwerpen die eronder vallen.
 * Indeling november 2026, akkoord opdrachtgever. Elk onderwerp hoort bij precies één doelstelling.
 */
export const OBJECTIVES: { code: string; pillar: number; title: string; topics: string[] }[] = [
  { code: "1.A", pillar: 1, title: "Digitalisering wordt gestuurd vanuit een vastgestelde koers en duidelijk eigenaarschap", topics: ["1.01", "1.08", "1.09", "1.12"] },
  { code: "1.B", pillar: 1, title: "Keuzes over projecten en aanschaf worden integraal gemaakt, op basis van waarde en capaciteit", topics: ["1.04", "1.05", "1.13"] },
  { code: "1.C", pillar: 1, title: "Het informatielandschap ontwikkelt in samenhang, onder architectuur en met regie op leveranciers", topics: ["1.07", "1.06", "1.11"] },
  { code: "1.D", pillar: 1, title: "Digitale Informatie is een wendbaar, volwassen en financieel beheerst team", topics: ["1.02", "1.03", "1.10"] },
  { code: "2.A", pillar: 2, title: "De gemeente voldoet aantoonbaar aan BIO2, NIS2 en ENSIA met een werkend ISMS", topics: ["2.01", "2.02", "2.03", "2.04", "2.13"] },
  { code: "2.B", pillar: 2, title: "Gegevens en systemen zijn beschermd, worden bewaakt en incidenten worden snel afgehandeld", topics: ["2.05", "2.08", "2.09", "2.10", "2.18"] },
  { code: "2.C", pillar: 2, title: "Kritieke dienstverlening loopt door of herstelt snel na uitval", topics: ["2.11", "2.12"] },
  { code: "2.D", pillar: 2, title: "Privacy en veilig gedrag zijn vanzelfsprekend in de hele organisatie", topics: ["2.06", "2.07", "2.14", "2.15", "2.16", "2.17"] },
  { code: "3.A", pillar: 3, title: "Volledig zicht en grip op assets, applicaties, licenties en certificaten", topics: ["3.01", "3.02", "3.03", "3.10", "3.11", "3.19"] },
  { code: "3.B", pillar: 3, title: "ICT-dienstverlening verloopt voorspelbaar via vaste ITSM-processen", topics: ["3.04", "3.05", "3.06", "3.07", "3.18"] },
  { code: "3.C", pillar: 3, title: "Een stabiele, moderne en veilige infrastructuur en werkplek", topics: ["3.08", "3.09", "3.14", "3.17", "3.20"] },
  { code: "3.D", pillar: 3, title: "Toegang is geautomatiseerd geregeld en beheerkennis is geborgd", topics: ["3.12", "3.13", "3.15", "3.16"] },
  { code: "4.A", pillar: 4, title: "Een betrouwbare en toekomstbestendige databasis met een geborgd datateam", topics: ["4.02", "4.03", "4.04", "4.05", "4.06", "4.20"] },
  { code: "4.B", pillar: 4, title: "Besluitvorming en sturing zijn datagedreven", topics: ["4.01", "4.07", "4.08", "4.09", "4.10"] },
  { code: "4.C", pillar: 4, title: "AI wordt verantwoord, veilig en organisatiebreed toegepast", topics: ["4.11", "4.12", "4.13", "4.14", "4.15", "4.17", "4.18"] },
  { code: "4.D", pillar: 4, title: "Gemeentelijke processen worden slimmer en efficiënter met data en AI", topics: ["4.16", "4.19"] },
  { code: "5.A", pillar: 5, title: "De informatiehuishouding voldoet aan Archiefwet en Woo", topics: ["5.01", "5.02", "5.07", "5.13"] },
  { code: "5.B", pillar: 5, title: "Informatie wordt duurzaam digitaal gearchiveerd en tijdig overgebracht", topics: ["5.03", "5.04", "5.05", "5.06", "5.08"] },
  { code: "5.C", pillar: 5, title: "Zaakgericht en digitaal samenwerken, met goede dossierkwaliteit", topics: ["5.09", "5.10", "5.11", "5.12"] },
  { code: "5.D", pillar: 5, title: "Informatievaardige medewerkers en een robuuste DIV-functie", topics: ["5.14", "5.15"] },
  { code: "6.A", pillar: 6, title: "Inwoners en ondernemers regelen zaken digitaal, eenvoudig en toegankelijk", topics: ["6.01", "6.09", "6.11", "6.13", "6.14", "6.15"] },
  { code: "6.B", pillar: 6, title: "Aanvragen en formulieren komen automatisch op de juiste plek", topics: ["6.04", "6.05", "6.12", "6.17"] },
  { code: "6.C", pillar: 6, title: "Processen zijn beschreven, verbeterd en aantoonbaar efficiënter", topics: ["6.02", "6.03", "6.16"] },
  { code: "6.D", pillar: 6, title: "Sociaal domein en ketenpartners zijn digitaal gekoppeld volgens Common Ground", topics: ["6.06", "6.07", "6.08", "6.10"] },
  { code: "7.A", pillar: 7, title: "Basisregistraties zijn betrouwbaar, actueel en integraal", topics: ["7.02", "7.03", "7.04", "7.05", "7.08", "7.09"] },
  { code: "7.B", pillar: 7, title: "Samenwerking in de keten en onder de Omgevingswet verloopt efficiënt", topics: ["7.06", "7.07", "7.13", "7.14"] },
  { code: "7.C", pillar: 7, title: "Geo-informatie ondersteunt besluitvorming en participatie", topics: ["7.10", "7.11", "7.12", "7.18", "7.19"] },
  { code: "7.D", pillar: 7, title: "Een toekomstbestendige GEO-functie", topics: ["7.01", "7.15", "7.16", "7.17", "7.20"] },
];

/** Ontwikkelthema's voor team- en afdelingsontwikkeling (een aparte ontwikkelrichting, geen achtste pijler). */
export const DEV_THEMES: { code: string; name: string; description: string; keywords: string[] }[] = [
  { code: "T1", name: "Medewerkersontwikkeling", keywords: ["pop", "ontwikkel", "opleiding", "certific", "coach", "talent", "loopbaan"],
    description: "POP-gesprekken, persoonlijke ontwikkelplannen, opleidingen en certificeringen, coaching, talent- en loopbaanontwikkeling, kennisdeling." },
  { code: "T2", name: "Zichtbaarheid en positionering", keywords: ["zichtba", "communicat", "kennissessie", "positioner", "advies"],
    description: "Zichtbaarheid in de organisatie, interne communicatie, kennissessies, successen delen, aansluiten bij vakteams, adviesrol versterken, behoeften proactief ophalen." },
  { code: "T3", name: "Samenwerking en teamcultuur", keywords: ["team", "samenwerk", "cultuur", "werkplezier", "overleg", "feedback", "uitje"],
    description: "Samenwerking tussen I&A, DIV en GEO, teamdagen, feedbackcultuur, gezamenlijke verantwoordelijkheid, samenwerking met andere afdelingen, minder eilandvorming." },
  { code: "T4", name: "Professionalisering en werkwijze", keywords: ["rol", "werkafspra", "proces", "kennisborg", "eigenaarschap", "werkwijze"],
    description: "Heldere rollen en verantwoordelijkheden, uniforme werkafspraken, procesverbetering, overlegstructuren, kennisborging, resultaatgericht werken, eigenaarschap." },
  { code: "T5", name: "Dienstverlening", keywords: ["dienstverlen", "klant", "tevreden", "bereikba", "ondersteun"],
    description: "Dienstverleningsafspraken, interne klanttevredenheid, verwachtingsmanagement, bereikbaarheid, kwaliteit van ondersteuning, proactieve advisering." },
  { code: "T6", name: "Formatie en expertise", keywords: ["formatie", "werving", "expertise", "inhuur", "capaciteit", "achtervang", "vervang"],
    description: "Strategische personeelsplanning, gewenste teamstructuur, werving, benodigde expertise, verdeling intern/extern, continuïteit en vervangbaarheid." },
];

/** Welke bronitems (A3-jaarplan, M&I-rapport, medewerkersinput) bij welk ontwikkelthema horen. */
export const THEME_REFS: Record<string, string[]> = {
  T1: ["A3-HR", "MI-WP1", "MW-11"],
  T2: ["MI-VN1", "MI-B3", "MW-10"],
  T3: ["A3-AM", "MW-10"],
  T4: ["A3-PR", "A3-MG", "MI-B4", "MW-12"],
  T5: ["A3-DG", "MI-VN1", "MI-B3"],
  T6: ["A3-BV", "A3-MG", "MI-WP0", "MI-VN10", "MI-B7", "MW-9"],
};

/**
 * Voorstel voor doelstellingen en meetbare resultaten per ontwikkelthema (status Concept; door de teamleider te bespreken).
 * `skip` = sla over als er in dit thema al een meetbaar resultaat bestaat waarvan de titel dit woord bevat (voorkomt dubbelingen).
 */
export const THEME_GOALS: { theme: string; objective: string; goals: { title: string; measure: string; target?: string; skip?: string }[] }[] = [
  { theme: "T1", objective: "Iedere medewerker werkt aan een actueel ontwikkelplan", goals: [
    { title: "Alle geplande POP-gesprekken gevoerd", measure: "Aandeel gevoerde POP-gesprekken van het aantal geplande", target: "100%", skip: "pop" },
    { title: "Persoonlijk ontwikkelplan vastgelegd per medewerker", measure: "Aantal medewerkers met een vastgelegd ontwikkelplan", target: "Alle medewerkers", skip: "opleidingsafspraak" },
  ] },
  { theme: "T1", objective: "Vakkennis is actueel en wordt gedeeld", goals: [
    { title: "Opleidingsplan Digitale Informatie vastgesteld", measure: "Opleidingsplan met budget vastgesteld (ja/nee)", target: "Vastgesteld" },
    { title: "Gevolgde opleidingen en certificeringen bijgehouden", measure: "Aantal afgeronde opleidingen en certificeringen per kwartaal" },
  ] },
  { theme: "T2", objective: "Digitale Informatie is zichtbaar en benaderbaar in de organisatie", goals: [
    { title: "Interne kennissessies voor de organisatie gerealiseerd", measure: "Aantal kennissessies per kwartaal" },
    { title: "Vaste rubriek van Digitale Informatie op intranet", measure: "Aantal berichten per kwartaal" },
  ] },
  { theme: "T2", objective: "Digitale Informatie is vroeg betrokken als adviseur", goals: [
    { title: "Vast aanspreekpunt per domein benoemd", measure: "Aandeel domeinen met een vast aanspreekpunt bij Digitale Informatie", target: "Alle domeinen" },
    { title: "Behoeften van vakteams periodiek opgehaald", measure: "Aantal vakteamoverleggen per kwartaal waarbij Digitale Informatie aansluit" },
  ] },
  { theme: "T3", objective: "I&A, DIV en GEO werken samen als één afdeling", goals: [
    { title: "Teambrede overleggen met I&A, DIV en GEO gehouden", measure: "Aantal teambrede overleggen per kwartaal", skip: "overleg" },
    { title: "Teamdag gehouden", measure: "Teamdag gehouden (ja/nee)", target: "Gehouden", skip: "uitje" },
  ] },
  { theme: "T3", objective: "Er is een open feedbackcultuur en een goed werkklimaat", goals: [
    { title: "MTO-uitkomsten besproken en verbeteracties afgesproken", measure: "Uitkomsten besproken en acties vastgelegd (ja/nee)", target: "Besproken", skip: "mto" },
  ] },
  { theme: "T4", objective: "Rollen, verantwoordelijkheden en werkafspraken zijn helder", goals: [
    { title: "Rollen en verantwoordelijkheden per team vastgelegd", measure: "Rolbeschrijving per team vastgesteld (ja/nee)", target: "Vastgesteld" },
    { title: "Uniforme werkafspraken vastgesteld en gedeeld", measure: "Werkafspraken vastgesteld en gedeeld (ja/nee)", target: "Vastgesteld" },
    { title: "Overlegstructuur van de afdeling vastgesteld", measure: "Overlegstructuur vastgesteld (ja/nee)", target: "Vastgesteld" },
  ] },
  { theme: "T4", objective: "Kennis is geborgd en niet persoonsafhankelijk", goals: [
    { title: "Werkinstructies voor kritieke taken vastgelegd", measure: "Aandeel kritieke taken met een actuele werkinstructie" },
  ] },
  { theme: "T5", objective: "Interne klanten weten wat ze van ons kunnen verwachten", goals: [
    { title: "Dienstverleningsafspraken met de organisatie vastgesteld", measure: "Dienstverleningsafspraken vastgesteld (ja/nee)", target: "Vastgesteld" },
    { title: "Bereikbaarheid en aanspreekpunten gepubliceerd op intranet", measure: "Gepubliceerd en actueel (ja/nee)", target: "Gepubliceerd" },
  ] },
  { theme: "T5", objective: "De kwaliteit van onze ondersteuning wordt gemeten en verbeterd", goals: [
    { title: "Interne klanttevredenheid gemeten", measure: "Meting uitgevoerd (ja/nee) en uitkomst" },
  ] },
  { theme: "T6", objective: "De formatie past bij onze taken en ambities", goals: [
    { title: "Strategische personeelsplanning vastgesteld", measure: "Personeelsplanning vastgesteld (ja/nee)", target: "Vastgesteld" },
    { title: "Gewenste teamstructuur vastgesteld", measure: "Teamstructuur vastgesteld (ja/nee)", target: "Vastgesteld" },
  ] },
  { theme: "T6", objective: "Continuïteit is geborgd met minder afhankelijkheid van individuen en inhuur", goals: [
    { title: "Openstaande vacatures ingevuld", measure: "Aantal openstaande vacatures" },
    { title: "Achtervang voor kritieke rollen geregeld", measure: "Aandeel kritieke rollen met achtervang" },
  ] },
];

/** Samenvoegen: eerder omgezette teamresultaten (titel bevat het trefwoord) gaan onder deze doelstelling uit THEME_GOALS. */
export const THEME_MERGE: { theme: string; keyword: string; objective: string }[] = [
  { theme: "T1", keyword: "pop", objective: "Iedere medewerker werkt aan een actueel ontwikkelplan" },
  { theme: "T1", keyword: "opleidingsafspraak", objective: "Iedere medewerker werkt aan een actueel ontwikkelplan" },
  { theme: "T2", keyword: "zichtbaarheid", objective: "Digitale Informatie is zichtbaar en benaderbaar in de organisatie" },
  { theme: "T3", keyword: "uitje", objective: "I&A, DIV en GEO werken samen als één afdeling" },
  { theme: "T3", keyword: "overleg", objective: "I&A, DIV en GEO werken samen als één afdeling" },
  { theme: "T3", keyword: "werkplezier", objective: "Er is een open feedbackcultuur en een goed werkklimaat" },
];
