/**
 * Herstructurering meetbare resultaten jaarplan 2027 (akkoord gebruiker, 1-12-2026).
 * Koppeling op de oorspronkelijke titel (niet op nummer: nummers verschillen per omgeving).
 * keep = bestaand resultaat (ID blijft) krijgt deze inhoud; new = nieuw resultaat, neemt bronnen, onderwerpen,
 * team en kan/wil-bijdragen over van de bron(nen); archive = samengevoegd in `into` en gearchiveerd.
 * Alles op status Concept; geen eigenaren en geen kwartaalplanning (conceptplanning staat alleen in de toelichting).
 */
export type RestructureItem =
  | { action: "keep" | "new"; sources: string[]; part: string; objective: string; title: string; measure: string; note: string }
  | { action: "archive"; sources: string[]; into: string };

export const RESTRUCTURE_2027: RestructureItem[] = [
 {
  "sources": [
   "IST- en doelarchitectuur vastgesteld, architectuurplaat actueel"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.C",
  "title": "IST-architectuur en actuele architectuurplaat beschikbaar",
  "measure": "Architectuur vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "IST- en doelarchitectuur vastgesteld, architectuurplaat actueel"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.C",
  "title": "Doelarchitectuur vastgesteld",
  "measure": "Doelarchitectuur vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "IST- en doelarchitectuur vastgesteld, architectuurplaat actueel"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.C",
  "title": "Architectuurroadmap met prioriteiten vastgesteld",
  "measure": "Roadmap beschikbaar",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Werken mét architectuur: elk project en elke aanschaf getoetst aan de architectuurkaders"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.C",
  "title": "Architectuurprincipes en toetsingskader vastgesteld",
  "measure": "Kader vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Werken mét architectuur: elk project en elke aanschaf getoetst aan de architectuurkaders"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.C",
  "title": "Architectuurtoetsing onderdeel van nieuwe projecten en applicatieaanschaffen",
  "measure": "100% van de relevante nieuwe initiatieven getoetst",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Project portfoliomanagement: elk project met projectplan, projectleider en prioriteit"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.B",
  "title": "Centraal portfolio van lopende en voorgenomen initiatieven beschikbaar",
  "measure": "Alle bekende initiatieven opgenomen",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Project portfoliomanagement: elk project met projectplan, projectleider en prioriteit"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.B",
  "title": "Proces voor prioritering en besluitvorming over nieuwe initiatieven ingericht",
  "measure": "Proces vastgesteld en in gebruik",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Project portfoliomanagement: elk project met projectplan, projectleider en prioriteit"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.B",
  "title": "Actieve projecten voorzien van projectplan, projecteigenaar en projectleider",
  "measure": "100% van actieve projecten",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Leveranciersmanagement: afspraken en periodiek overleg met kernleveranciers"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.C",
  "title": "Kernleveranciers, contracten en dienstverleningsafspraken inzichtelijk",
  "measure": "Overzicht van alle kernleveranciers beschikbaar",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Leveranciersmanagement: afspraken en periodiek overleg met kernleveranciers"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.C",
  "title": "Structurele leveranciersoverleggen met kernleveranciers ingericht",
  "measure": "100% van kernleveranciers",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Leveranciersmanagement: afspraken en periodiek overleg met kernleveranciers"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.C",
  "title": "Prestatiebeoordeling van kernleveranciers uitgevoerd",
  "measure": "Alle kernleveranciers beoordeeld",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Financiën, formatie en planning van team Digitale Informatie helder"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.D",
  "title": "Actueel budgetoverzicht Digitale Informatie beschikbaar",
  "measure": "Budgetten, verplichtingen en prognose inzichtelijk",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Financiën, formatie en planning van team Digitale Informatie helder"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.D",
  "title": "Periodieke financiële sturing ingericht",
  "measure": "Financiële prognose ieder kwartaal beschikbaar",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Minder inhuur: op het niveau van vergelijkbare gemeenten"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.D",
  "title": "Huidige inhuur en vergelijking met vergelijkbare gemeenten inzichtelijk",
  "measure": "Nulmeting en benchmark beschikbaar",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Minder inhuur: op het niveau van vergelijkbare gemeenten"
  ],
  "action": "new",
  "part": "P1",
  "objective": "1.D",
  "title": "Afbouwplan voor structurele externe inhuur vastgesteld",
  "measure": "Plan met financiële impact en gevolgen voor formatie vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Minder inhuur: op het niveau van vergelijkbare gemeenten"
  ],
  "action": "keep",
  "part": "P1",
  "objective": "1.D",
  "title": "Inhuur teruggebracht naar het niveau van vergelijkbare gemeenten",
  "measure": "Conform vastgestelde benchmark",
  "note": "Conceptplanning: januari 2028. Termijn: januari 2028."
 },
 {
  "sources": [
   "Data Security M365 afgerond en overgedragen aan beheer"
  ],
  "action": "keep",
  "part": "P2",
  "objective": "2.B",
  "title": "Gevoeligheidslabels in Microsoft 365 ingericht en in gebruik",
  "measure": "Vastgestelde labels actief binnen afgesproken scope",
  "note": "Conceptplanning: Q1. Controleer eerst wat eind 2026 al is gerealiseerd; neem dat niet opnieuw als openstaand op."
 },
 {
  "sources": [
   "Data Security M365 afgerond en overgedragen aan beheer"
  ],
  "action": "new",
  "part": "P2",
  "objective": "2.B",
  "title": "Data Security M365 overgedragen aan regulier beheer",
  "measure": "Beheerafspraken en verantwoordelijkheden vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Nulmeting en gap-analyse informatiebeveiliging (BIO2/NIS2) uitgevoerd, actieplan vastgesteld"
  ],
  "action": "keep",
  "part": "P2",
  "objective": "2.A",
  "title": "Nulmeting en gap-analyse BIO2 en Cyberbeveiligingswet beschikbaar",
  "measure": "Afwijkingen en risico's inzichtelijk",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Nulmeting en gap-analyse informatiebeveiliging (BIO2/NIS2) uitgevoerd, actieplan vastgesteld"
  ],
  "action": "new",
  "part": "P2",
  "objective": "2.A",
  "title": "Geprioriteerd verbeterplan informatiebeveiliging vastgesteld",
  "measure": "Maatregelen voorzien van eigenaar en termijn",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Business Continuity Management ingericht: BCP actueel en uitwijk getest"
  ],
  "action": "new",
  "part": "P2",
  "objective": "2.C",
  "title": "Kritieke processen en applicaties met continuïteitseisen vastgesteld",
  "measure": "Alle geïdentificeerde kritieke processen opgenomen",
  "note": "Conceptplanning: Q2. Gebruik het applicatieoverzicht uit pijler 3 als bron; geen tweede applicatieregister."
 },
 {
  "sources": [
   "Business Continuity Management ingericht: BCP actueel en uitwijk getest"
  ],
  "action": "keep",
  "part": "P2",
  "objective": "2.C",
  "title": "Business Continuity Plan vastgesteld en actueel",
  "measure": "BCP vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Business Continuity Management ingericht: BCP actueel en uitwijk getest"
  ],
  "action": "new",
  "part": "P2",
  "objective": "2.C",
  "title": "Uitwijk- en hersteltest uitgevoerd en geëvalueerd",
  "measure": "Testrapport en verbeterpunten beschikbaar",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Bewust veilig gedrag: verplichte security-awarenesstraining door alle medewerkers"
  ],
  "action": "keep",
  "part": "P2",
  "objective": "2.D",
  "title": "Medewerkers hebben de verplichte security-awarenesstraining afgerond",
  "measure": "100% van medewerkers voor wie de training verplicht is",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Onboarding van nieuwe medewerkers met aandacht voor privacy en informatiebeveiliging"
  ],
  "action": "keep",
  "part": "P2",
  "objective": "2.D",
  "title": "Privacy en informatiebeveiliging geborgd in het onboardingproces",
  "measure": "Vastgesteld onboardingprogramma in gebruik",
  "note": "Conceptplanning: Q3. Meet na implementatie structureel het percentage nieuwe medewerkers dat dit onderdeel heeft doorlopen."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P2",
  "objective": "2.D",
  "title": "Bestuurders hebben de informatiebeveiligingstraining (Cyberbeveiligingswet) afgerond",
  "measure": "100% van de bestuurders binnen de vastgestelde doelgroep",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P2",
  "objective": "2.B",
  "title": "Pentestbevindingen beoordeeld, geprioriteerd en belegd",
  "measure": "Alle bevindingen voorzien van risicobeoordeling, eigenaar en hersteltermijn",
  "note": "Conceptplanning: Q1. Voeg de daadwerkelijke bevindingen toe zodra beschikbaar; verzin geen bevindingen. Urgente risico's direct oppakken, niet wachten op de kwartaalplanning."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P2",
  "objective": "2.B",
  "title": "Kritieke en hoog-risicobevindingen uit de pentest verholpen of aantoonbaar gemitigeerd",
  "measure": "100% binnen de risicogestuurde hersteltermijn",
  "note": "Conceptplanning: risicogestuurd. Urgente risico's direct oppakken, niet wachten op de kwartaalplanning."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P2",
  "objective": "2.B",
  "title": "Herstel van pentestbevindingen gevalideerd",
  "measure": "Herstel van relevante bevindingen aantoonbaar gecontroleerd",
  "note": "Conceptplanning: na herstel."
 },
 {
  "sources": [
   "Toegang op orde: functiegroepen en geautomatiseerd in- en uitdienstproces (HelloID)"
  ],
  "action": "keep",
  "part": "P3",
  "objective": "3.D",
  "title": "Functiegroepen en bijbehorende standaardautorisaties vastgesteld",
  "measure": "Autorisatiematrix voor afgesproken scope beschikbaar",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Toegang op orde: functiegroepen en geautomatiseerd in- en uitdienstproces (HelloID)"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.D",
  "title": "Indienstproces geautomatiseerd via HelloID",
  "measure": "% ondersteunde nieuwe accounts automatisch ingericht",
  "note": "Conceptplanning: Q3. Percentage definitief vaststellen zodra de technische mogelijkheden bekend zijn."
 },
 {
  "sources": [
   "Toegang op orde: functiegroepen en geautomatiseerd in- en uitdienstproces (HelloID)"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.D",
  "title": "Uitdienstproces geautomatiseerd via HelloID",
  "measure": "% ondersteunde accounts tijdig automatisch afgesloten",
  "note": "Conceptplanning: Q4. Percentage definitief vaststellen zodra de technische mogelijkheden bekend zijn."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.B",
  "title": "Besluit over toekomstige ITSM-tooling en inrichting genomen",
  "measure": "Goedgekeurd voorstel inclusief kosten en verwervingsroute",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "keep",
  "part": "P3",
  "objective": "3.B",
  "title": "ITSM-tool beschikbaar voor de afgesproken dienstverlening",
  "measure": "Tool ingericht en beschikbaar",
  "note": "Conceptplanning: Q3/Q4 (afhankelijk van de verwervingsroute). Afhankelijk van verwerving/aanbesteding en de gekozen route."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.B",
  "title": "Incidentmanagement ingericht en in gebruik",
  "measure": "Proces vastgesteld en operationeel",
  "note": "Conceptplanning: Q3/Q4 (afhankelijk van de verwervingsroute). Afhankelijk van verwerving/aanbesteding en de gekozen route."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.B",
  "title": "Changemanagement ingericht en in gebruik",
  "measure": "Proces vastgesteld en operationeel",
  "note": "Conceptplanning: Q4. Afhankelijk van verwerving/aanbesteding en de gekozen route."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.B",
  "title": "Asset- en configuratiemanagement ingericht en in gebruik",
  "measure": "Afgesproken assets en configuraties geregistreerd",
  "note": "Conceptplanning: 2028. 2028, of eerder indien haalbaar."
 },
 {
  "sources": [
   "Regie op ICT: ITSM-processen (incident, change, problem, asset en configuratie) ingericht in tooling"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.B",
  "title": "Problemmanagement ingericht en in gebruik",
  "measure": "Proces vastgesteld en operationeel",
  "note": "Conceptplanning: 2028. 2028, of eerder indien haalbaar."
 },
 {
  "sources": [
   "Certificaten, licenties en applicaties in beeld met vervaldata en beheerder"
  ],
  "action": "keep",
  "part": "P3",
  "objective": "3.A",
  "title": "Actueel applicatieoverzicht inclusief verantwoordelijke beheerder beschikbaar",
  "measure": "Alle bekende applicaties geregistreerd",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Certificaten, licenties en applicaties in beeld met vervaldata en beheerder"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.A",
  "title": "Back-up- en herstelvoorzieningen per applicatie inzichtelijk",
  "measure": "Voor alle applicaties is de situatie bekend, inclusief ontbrekende voorzieningen",
  "note": "Conceptplanning: Q2. Zelfstandig meetbaar resultaat, geen tussenresultaat."
 },
 {
  "sources": [
   "Certificaten, licenties en applicaties in beeld met vervaldata en beheerder"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.A",
  "title": "Certificatenoverzicht met vervaldata en verantwoordelijke beheerders beschikbaar",
  "measure": "Alle bekende relevante certificaten geregistreerd",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Certificaten, licenties en applicaties in beeld met vervaldata en beheerder"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.A",
  "title": "Licentieoverzicht met aantallen, contracttermijnen en verantwoordelijke beheerders beschikbaar",
  "measure": "Alle relevante licenties geregistreerd",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Certificaten, licenties en applicaties in beeld met vervaldata en beheerder"
  ],
  "action": "new",
  "part": "P3",
  "objective": "3.A",
  "title": "Signalering van aflopende certificaten en licenties ingericht",
  "measure": "Signalering operationeel voor geregistreerde vervaldata",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Achtervang voor kritieke taken geregeld"
  ],
  "action": "archive",
  "into": "Achtervang voor kritieke taken en rollen geregeld"
 },
 {
  "sources": [],
  "action": "new",
  "part": "P3",
  "objective": "3.C",
  "title": "Budget voor vervanging verkiezingslaptops beschikbaar gesteld",
  "measure": "Budgetdekking bevestigd door verkiezingsteam",
  "note": "Conceptplanning: vóór aanschaf. Budget beschikbaar te stellen door het verkiezingsteam; dekking vanuit de postbus Verkiezingen."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P3",
  "objective": "3.C",
  "title": "Verkiezingslaptops vervangen en operationeel",
  "measure": "100% van de te vervangen laptops gereed en getest",
  "note": "Conceptplanning: vóór verkiezingen."
 },
 {
  "sources": [],
  "action": "new",
  "part": "P3",
  "objective": "3.C",
  "title": "Windows 10-computers bij de balie vervangen",
  "measure": "Alle betreffende computers vervangen en operationeel",
  "note": "Conceptplanning: z.s.m.. Nog te bevestigen: of de baliecomputers uit het verkiezingsbudget mogen worden gefinancierd (niet als vastgesteld beschouwen)."
 },
 {
  "sources": [
   "Datavisie vastgesteld door MT/DT, met roadmap en prioriteiten"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.B",
  "title": "Datavisie met roadmap en prioriteiten vastgesteld door MT/DT",
  "measure": "Visie en roadmap vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Proces voor vraagarticulatie, prioritering en realisatie van data- en informatieproducten ingericht"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.A",
  "title": "Centraal proces voor aanvragen en prioriteren van data- en informatieproducten ingericht",
  "measure": "Proces en intake in gebruik",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Proces voor vraagarticulatie, prioritering en realisatie van data- en informatieproducten ingericht"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.A",
  "title": "Nieuwe data- en informatieverzoeken via het centrale proces afgehandeld",
  "measure": "Minimaal 90% van de nieuwe verzoeken volgt het proces",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Datakwaliteit en datamanagement geborgd (data-eigenaarschap, datacatalogus)"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.A",
  "title": "Kritieke datasets geïnventariseerd en geprioriteerd",
  "measure": "Overzicht kritieke datasets beschikbaar",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Datakwaliteit en datamanagement geborgd (data-eigenaarschap, datacatalogus)"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.A",
  "title": "Data-eigenaren voor kritieke datasets benoemd",
  "measure": "100% van de geïdentificeerde kritieke datasets",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Datakwaliteit en datamanagement geborgd (data-eigenaarschap, datacatalogus)"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.A",
  "title": "Datacatalogus voor kritieke datasets beschikbaar",
  "measure": "Geprioriteerde datasets opgenomen",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Datakwaliteit en datamanagement geborgd (data-eigenaarschap, datacatalogus)"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.A",
  "title": "Datakwaliteitsmetingen ingericht voor geselecteerde prioritaire datasets",
  "measure": "Minimaal drie prioritaire datasets met kwaliteitsmetingen",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Datateam structureel geborgd in vaste formatie"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.A",
  "title": "Structurele formatie voor het datateam uitgebreid",
  "measure": "Eén extra vaste FTE dataspecialist conform advies",
  "note": "Conceptplanning: Q3. Afstemmen op beschikbare formatie en besluitvorming."
 },
 {
  "sources": [
   "AI-strategie en -beleid vastgesteld en gecommuniceerd, met richtlijnen voor het gebruik van AI-tools"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.C",
  "title": "Richtlijnen voor veilig en verantwoord AI-gebruik vastgesteld en gecommuniceerd",
  "measure": "Richtlijnen beschikbaar voor medewerkers",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "AI-strategie en -beleid vastgesteld en gecommuniceerd, met richtlijnen voor het gebruik van AI-tools"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.C",
  "title": "AI-strategie en roadmap vastgesteld",
  "measure": "Strategie, prioriteiten en governance vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "AI-pilots (o.a. GovGPT) uitgevoerd en geëvalueerd"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.C",
  "title": "GovGPT-pilot geëvalueerd inclusief besluit over vervolg",
  "measure": "Evaluatie en besluit beschikbaar",
  "note": "Conceptplanning: Q2. Concrete pilots en aantallen bevestigen voordat de planning definitief wordt."
 },
 {
  "sources": [
   "AI-pilots (o.a. GovGPT) uitgevoerd en geëvalueerd"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.C",
  "title": "Aanvullende AI-pilots geëvalueerd",
  "measure": "Minimaal twee aanvullende pilots met besluit over vervolg",
  "note": "Conceptplanning: Q4. Concrete pilots en aantallen bevestigen voordat de planning definitief wordt."
 },
 {
  "sources": [
   "AI-geletterdheid: medewerkers weten wat wel en niet kan met AI"
  ],
  "action": "new",
  "part": "P4",
  "objective": "4.C",
  "title": "Basisinstructie over verantwoord AI-gebruik beschikbaar",
  "measure": "Instructie gepubliceerd en beschikbaar",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "AI-geletterdheid: medewerkers weten wat wel en niet kan met AI"
  ],
  "action": "keep",
  "part": "P4",
  "objective": "4.C",
  "title": "Medewerkers hebben de basisinstructie AI gevolgd",
  "measure": "Voorstel: minimaal 90% van de doelgroep",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Archivering en retentie in Microsoft 365 (Outlook en SharePoint) ingevoerd"
  ],
  "action": "keep",
  "part": "P5",
  "objective": "5.B",
  "title": "Retentie- en archiveringsbeleid voor Microsoft 365 vastgesteld",
  "measure": "Beleid vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Archivering en retentie in Microsoft 365 (Outlook en SharePoint) ingevoerd"
  ],
  "action": "new",
  "part": "P5",
  "objective": "5.B",
  "title": "Retentiebeleid in Outlook geïmplementeerd",
  "measure": "Beleid actief binnen afgesproken scope",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Archivering en retentie in Microsoft 365 (Outlook en SharePoint) ingevoerd"
  ],
  "action": "new",
  "part": "P5",
  "objective": "5.B",
  "title": "Retentiebeleid in SharePoint geïmplementeerd",
  "measure": "Beleid actief binnen afgesproken scope",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Informatiebeheerplan gereed"
  ],
  "action": "keep",
  "part": "P5",
  "objective": "5.A",
  "title": "Informatiebeheerplan vastgesteld",
  "measure": "Plan vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Nieuwe export naar het e-depot en overbrenging milieuvergunningen naar het RHC"
  ],
  "action": "keep",
  "part": "P5",
  "objective": "5.B",
  "title": "Nieuwe export naar het e-depot succesvol uitgevoerd",
  "measure": "Export verwerkt en gevalideerd",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Nieuwe export naar het e-depot en overbrenging milieuvergunningen naar het RHC"
  ],
  "action": "new",
  "part": "P5",
  "objective": "5.B",
  "title": "Milieuvergunningen overgebracht naar het RHC",
  "measure": "Overbrenging bevestigd",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Fysiek archief in de kluis in eigen beheer verder geordend"
  ],
  "action": "new",
  "part": "P5",
  "objective": "5.B",
  "title": "Omvang en ordeningsachterstand fysiek archief inzichtelijk",
  "measure": "Nulmeting in strekkende meters of archiefeenheden",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Fysiek archief in de kluis in eigen beheer verder geordend"
  ],
  "action": "keep",
  "part": "P5",
  "objective": "5.B",
  "title": "Geprioriteerd gedeelte van het fysieke archief geordend",
  "measure": "Vastgesteld aantal meters/archiefeenheden verwerkt (na nulmeting)",
  "note": "Conceptplanning: Q4. Definitieve streefwaarde bepalen na de nulmeting."
 },
 {
  "sources": [
   "Werkwijze digitaal samenwerken (Teams en SharePoint) vastgelegd en gecommuniceerd"
  ],
  "action": "keep",
  "part": "P5",
  "objective": "5.C",
  "title": "Uniforme werkwijze voor digitaal samenwerken in Teams en SharePoint vastgesteld",
  "measure": "Werkwijze vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Werkwijze digitaal samenwerken (Teams en SharePoint) vastgelegd en gecommuniceerd"
  ],
  "action": "new",
  "part": "P5",
  "objective": "5.C",
  "title": "Werkwijze digitaal samenwerken gecommuniceerd en beschikbaar voor medewerkers",
  "measure": "Instructies gepubliceerd en communicatie uitgevoerd",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Koppelingenbeleid en visie op Common Ground vastgesteld"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.D",
  "title": "Visie op Dimpact en Common Ground vastgesteld",
  "measure": "Strategische richting en positie van de gemeente vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Koppelingenbeleid en visie op Common Ground vastgesteld"
  ],
  "action": "keep",
  "part": "P6",
  "objective": "6.D",
  "title": "Koppelingenbeleid en uitgangspunten voor gegevensuitwisseling vastgesteld",
  "measure": "Beleid vastgesteld",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Formulieren automatisch in JOIN en migratie OpenOnline naar PodiumD"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.B",
  "title": "Migratie van OpenOnline naar PodiumD afgerond",
  "measure": "Alle formulieren binnen de afgesproken scope gemigreerd",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Formulieren automatisch in JOIN en migratie OpenOnline naar PodiumD"
  ],
  "action": "keep",
  "part": "P6",
  "objective": "6.B",
  "title": "Geprioriteerde digitale formulieren automatisch gekoppeld aan JOIN",
  "measure": "Alle formulieren binnen de prioritaire scope gekoppeld",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Processen in beeld: één proces per maand uitgewerkt"
  ],
  "action": "keep",
  "part": "P6",
  "objective": "6.C",
  "title": "Eerste twee geprioriteerde processen uitgewerkt volgens A3-methodiek",
  "measure": "Twee processen uitgewerkt",
  "note": "Conceptplanning: Q2. Oorspronkelijke ambitie van twaalf processen blijft behouden, maar is geen harde afspraak zolang capaciteit en complexiteit niet bekend zijn."
 },
 {
  "sources": [
   "Processen in beeld: één proces per maand uitgewerkt"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.C",
  "title": "Vier geprioriteerde processen aanvullend uitgewerkt",
  "measure": "Vier aanvullende processen uitgewerkt",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Processen in beeld: één proces per maand uitgewerkt"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.C",
  "title": "Zes geprioriteerde processen aanvullend uitgewerkt",
  "measure": "Zes aanvullende processen uitgewerkt",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Digitale toegankelijkheid van de hoofddomeinen op orde"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.A",
  "title": "Toegankelijkheidsstatus van de hoofddomeinen actueel en inzichtelijk",
  "measure": "Alle hoofddomeinen voorzien van actuele status en verklaring",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Digitale toegankelijkheid van de hoofddomeinen op orde"
  ],
  "action": "keep",
  "part": "P6",
  "objective": "6.A",
  "title": "Geprioriteerde toegankelijkheidsproblemen opgelost",
  "measure": "Afgesproken verbetermaatregelen aantoonbaar uitgevoerd",
  "note": "Conceptplanning: Q4. Planning mag niet leiden tot uitstel van maatregelen waarvoor eerdere wettelijke of bestuurlijke verplichtingen gelden."
 },
 {
  "sources": [
   "Digitale Wmo- en Jeugdbeschikkingen en koppeling sociaal domein met het zaaksysteem"
  ],
  "action": "keep",
  "part": "P6",
  "objective": "6.D",
  "title": "Digitale verzending Wmo-beschikkingen operationeel",
  "measure": "Vastgestelde doelgroep kan digitaal worden bediend",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Digitale Wmo- en Jeugdbeschikkingen en koppeling sociaal domein met het zaaksysteem"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.D",
  "title": "Digitale verzending Jeugdbeschikkingen operationeel",
  "measure": "Vastgestelde doelgroep kan digitaal worden bediend",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Digitale Wmo- en Jeugdbeschikkingen en koppeling sociaal domein met het zaaksysteem"
  ],
  "action": "new",
  "part": "P6",
  "objective": "6.D",
  "title": "Koppeling sociaal domein met het zaaksysteem operationeel",
  "measure": "Koppeling getest en in gebruik",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Samenwerkingsportaal BAG met BSGR in gebruik"
  ],
  "action": "keep",
  "part": "P7",
  "objective": "7.B",
  "title": "Samenwerkingsportaal BAG met BSGR operationeel",
  "measure": "Portaal in gebruik",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Digital Twin gemeentebreed verder uitgerold"
  ],
  "action": "new",
  "part": "P7",
  "objective": "7.C",
  "title": "Geprioriteerde toepassingen van de Digital Twin vastgesteld met vakteams",
  "measure": "Overzicht van concrete toepassingen en betrokken vakteams",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Digital Twin gemeentebreed verder uitgerold"
  ],
  "action": "keep",
  "part": "P7",
  "objective": "7.C",
  "title": "Nieuwe toepassingen van de Digital Twin operationeel",
  "measure": "Voorstel: twee nieuwe toepassingen daadwerkelijk in gebruik",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "GEO tijdig betrokken bij programma's onder de Omgevingswet"
  ],
  "action": "new",
  "part": "P7",
  "objective": "7.B",
  "title": "Werkafspraken over betrokkenheid van GEO bij programma's onder de Omgevingswet vastgesteld",
  "measure": "Werkafspraken vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "GEO tijdig betrokken bij programma's onder de Omgevingswet"
  ],
  "action": "keep",
  "part": "P7",
  "objective": "7.B",
  "title": "GEO vanaf de start betrokken bij relevante nieuwe programma's onder de Omgevingswet",
  "measure": "100% van relevante nieuwe programma's",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "POP-gesprekken: structurele gesprekscyclus met iedere medewerker"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T1.A",
  "title": "POP-gesprekken gevoerd met alle medewerkers",
  "measure": "100% van medewerkers",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Persoonlijke ontwikkeling: opleidingsafspraak per medewerker"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T1.A",
  "title": "Persoonlijke ontwikkel- en opleidingsafspraken vastgelegd",
  "measure": "100% van medewerkers",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Opleidingsplan Digitale Informatie vastgesteld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T1.B",
  "title": "Opleidingsplan Digitale Informatie inclusief budget vastgesteld",
  "measure": "Plan vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Gevolgde opleidingen en certificeringen bijgehouden"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T1.B",
  "title": "Uitgevoerde opleidingen en certificeringen centraal inzichtelijk",
  "measure": "Overzicht actueel",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Vast aanspreekpunt per domein benoemd"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T2.B",
  "title": "Vaste aanspreekpunten per domein benoemd en gepubliceerd",
  "measure": "Alle domeinen voorzien van aanspreekpunt",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Bereikbaarheid en aanspreekpunten gepubliceerd op intranet"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T5.A",
  "title": "Bereikbaarheid van Digitale Informatie gepubliceerd",
  "measure": "Actuele informatie beschikbaar op intranet",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Meer zichtbaarheid van Digitale Informatie in de organisatie"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T2.A",
  "title": "Structurele communicatie vanuit Digitale Informatie ingericht",
  "measure": "Minimaal één inhoudelijke update per maand vanaf Q2",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Vaste rubriek van Digitale Informatie op intranet"
  ],
  "action": "archive",
  "into": "Structurele communicatie vanuit Digitale Informatie ingericht"
 },
 {
  "sources": [
   "Interne kennissessies voor de organisatie gerealiseerd"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T2.A",
  "title": "Kennissessies voor de organisatie gerealiseerd",
  "measure": "Voorstel: vier sessies in 2027",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Behoeften van vakteams periodiek opgehaald"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T2.B",
  "title": "Periodieke afstemming met vakteams ingericht",
  "measure": "Alle geprioriteerde vakteams periodiek gesproken",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Gewenste teamstructuur vastgesteld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T6.A",
  "title": "Gewenste teamstructuur Digitale Informatie vastgesteld",
  "measure": "Teamstructuur vastgesteld",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Rollen en verantwoordelijkheden per team vastgelegd"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T4.A",
  "title": "Rollen en verantwoordelijkheden per team vastgesteld",
  "measure": "Alle teams voorzien van rolbeschrijvingen",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Uniforme werkafspraken vastgesteld en gedeeld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T4.A",
  "title": "Uniforme werkafspraken vastgesteld en gedeeld",
  "measure": "Werkafspraken beschikbaar voor alle teams",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Overlegstructuur van de afdeling vastgesteld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T4.A",
  "title": "Overlegstructuur van Digitale Informatie ingericht",
  "measure": "Overlegstructuur vastgesteld en in gebruik",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Werkinstructies voor kritieke taken vastgelegd"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T4.B",
  "title": "Werkinstructies voor kritieke taken beschikbaar",
  "measure": "100% van de geïdentificeerde kritieke taken",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Achtervang voor kritieke rollen geregeld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T6.B",
  "title": "Achtervang voor kritieke taken en rollen geregeld",
  "measure": "100% van de geïdentificeerde kritieke taken en rollen",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Dienstverleningsafspraken met de organisatie vastgesteld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T5.A",
  "title": "Dienstverleningsafspraken met de organisatie vastgesteld",
  "measure": "Dienstverleningsafspraken vastgesteld",
  "note": "Conceptplanning: Q3."
 },
 {
  "sources": [
   "Interne klanttevredenheid gemeten"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T5.B",
  "title": "Interne klanttevredenheid over Digitale Informatie inzichtelijk",
  "measure": "Nulmeting uitgevoerd en resultaten beschikbaar",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Financiën, formatie en planning van team Digitale Informatie helder",
   "Strategische personeelsplanning vastgesteld"
  ],
  "action": "new",
  "part": "Team",
  "objective": "T6.A",
  "title": "Actueel overzicht van formatie, bezetting en inhuur beschikbaar",
  "measure": "Overzicht beschikbaar en afgestemd",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Strategische personeelsplanning vastgesteld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T6.A",
  "title": "Strategische personeelsplanning vastgesteld",
  "measure": "Plan vastgesteld",
  "note": "Conceptplanning: Q2."
 },
 {
  "sources": [
   "Openstaande vacatures ingevuld"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T6.B",
  "title": "Geprioriteerde en gefinancierde vacatures ingevuld",
  "measure": "Ingevulde vacatures t.o.v. vastgestelde behoefte",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Teamuitje en gezamenlijke teammomenten"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T3.A",
  "title": "Gezamenlijke teammomenten gerealiseerd",
  "measure": "Minimaal twee gezamenlijke momenten per jaar",
  "note": "Conceptplanning: Q4."
 },
 {
  "sources": [
   "Teambreed overleg en kennisdelen: weten waar we elkaar mee kunnen helpen"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T3.A",
  "title": "Structurele teamoverleggen met kennisdeling ingericht",
  "measure": "Minimaal één teambreed overleg per maand",
  "note": "Conceptplanning: Q1."
 },
 {
  "sources": [
   "Meer werkplezier: MTO-score van team Digitale Informatie"
  ],
  "action": "keep",
  "part": "Team",
  "objective": "T3.B",
  "title": "Werkplezier binnen Digitale Informatie gemeten",
  "measure": "MTO-score en uitkomsten beschikbaar",
  "note": "Conceptplanning: Q2. Concrete verbeterdoelstelling voor de MTO-score pas vaststellen na de nulmeting."
 },
 {
  "sources": [
   "Meer werkplezier: MTO-score van team Digitale Informatie"
  ],
  "action": "new",
  "part": "Team",
  "objective": "T3.B",
  "title": "Geprioriteerde verbeterafspraken naar aanleiding van MTO vastgesteld",
  "measure": "Verbeterafspraken met eigenaar beschikbaar",
  "note": "Conceptplanning: Q3."
 }
];
