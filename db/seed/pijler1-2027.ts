/**
 * Pijler 1 – uitwerking meetbare resultaten (akkoord gebruiker, 2-12-2026).
 * 1.A koers/regie/eigenaarschap (bestaand), formatie onder bestaande 1.D, werkafspraken in nieuwe doelstelling 1.E.
 * `from` = oorspronkelijke titel van een bestaand resultaat dat wordt geactualiseerd/verplaatst (ID blijft); zonder `from` = nieuw.
 * Alles op Concept; ingepland in het voorgestelde kwartaal van 2027 (tenzij al ingepland).
 */
export const P1_NEW_OBJECTIVE = {
  code: "1.E",
  title: "Digitale Informatie werkt vanuit heldere structuren en uniforme werkafspraken",
  desired_result:
    "Interne professionalisering van de afdeling, een effectieve overlegstructuur en duidelijkheid over de dagelijkse samenwerking. " +
    "Uitgangspunten: onderscheid tussen strategische, tactische en operationele overleggen; duidelijke afbakening tussen informatie delen, " +
    "afstemmen en besluiten nemen; geen dubbelingen tussen overleggen; helder welke onderwerpen in werkoverleggen, teambrede overleggen, " +
    "portfolio-overleggen en managementoverleggen thuishoren; ieder overleg heeft een duidelijk doel en toegevoegde waarde; " +
    "overlegbelasting voor medewerkers beperken; acties en besluiten worden daadwerkelijk opgevolgd.",
};

/** Alleen ingevuld als 1.D nog geen gewenst resultaat heeft. */
export const P1_D_DESIRED =
  "Een wendbaar, volwassen en financieel beheerst team met een passende teamstructuur, formatie en expertise om de strategische ambities te realiseren. " +
  "Uitgangspunten: rekening houden met de positionering van Data & AI, informatiebeveiliging, functioneel beheer, advies en architectuur, DIV en GEO; " +
  "eerst bepalen welke organisatie nodig is, de huidige formatie is niet leidend; onderscheid tussen structureel benodigde interne expertises en " +
  "specialistische expertises die extern ingehuurd kunnen worden; structurele afhankelijkheid van externe inhuur verminderen; " +
  "ambitie: externe inhuur uiterlijk januari 2028 op het niveau van vergelijkbare gemeenten.";

export type P1Item = { objective: "1.A" | "1.D" | "1.E"; title: string; measure: string; quarter: 1 | 2 | 3 | 4; from?: string };

export const P1_ITEMS: P1Item[] = [
  { objective: "1.A", title: "Strategische visie op digitalisering vastgesteld", measure: "Visie vastgesteld door MT/DT", quarter: 2 },
  { objective: "1.A", title: "Gemeentebrede digitaliseringsroadmap beschikbaar", measure: "Roadmap met ambities en prioriteiten voor 2027–2029 beschikbaar", quarter: 3 },
  { objective: "1.A", title: "Centraal portfolio van digitaliseringsinitiatieven beschikbaar", measure: "100% van de bekende initiatieven opgenomen", quarter: 1, from: "Centraal portfolio van lopende en voorgenomen initiatieven beschikbaar" },
  { objective: "1.A", title: "Eigenaarschap van digitaliseringsinitiatieven belegd", measure: "100% van de actieve initiatieven heeft een eigenaar", quarter: 2 },
  { objective: "1.A", title: "Afwegingskader voor digitaliseringsinitiatieven vastgesteld", measure: "Uniforme criteria voor prioritering vastgesteld", quarter: 2, from: "Proces voor prioritering en besluitvorming over nieuwe initiatieven ingericht" },
  { objective: "1.A", title: "Besluitvormingsstructuur voor digitalisering vastgesteld", measure: "Rollen, mandaten en verantwoordelijkheden vastgesteld", quarter: 2 },
  { objective: "1.A", title: "Portfoliomanagement structureel in gebruik", measure: "Minimaal eenmaal per kwartaal integrale prioritering", quarter: 3 },
  { objective: "1.A", title: "Strategische voortgangsrapportage digitalisering beschikbaar", measure: "Ieder kwartaal inzicht in resultaten, risico's en afwijkingen", quarter: 4 },
  { objective: "1.D", title: "Actuele formatie en bezetting Digitale Informatie inzichtelijk", measure: "Volledig overzicht van formatie, bezetting, vacatures en externe inhuur", quarter: 1, from: "Actueel overzicht van formatie, bezetting en inhuur beschikbaar" },
  { objective: "1.D", title: "Gewenste teamstructuur Digitale Informatie vastgesteld", measure: "Teamindeling en positionering van de teams vastgesteld", quarter: 1, from: "Gewenste teamstructuur Digitale Informatie vastgesteld" },
  { objective: "1.D", title: "Benodigde formatie en expertises per team vastgesteld", measure: "Benodigde FTE, functies en expertises per team inzichtelijk, onafhankelijk van de huidige beschikbare formatie", quarter: 2 },
  { objective: "1.D", title: "Formatie- en ontwikkelplan Digitale Informatie vastgesteld", measure: "Verschil tussen huidige en gewenste situatie inzichtelijk, inclusief financiële impact en wervingsbehoefte", quarter: 2, from: "Strategische personeelsplanning vastgesteld" },
  { objective: "1.D", title: "Rollen en verantwoordelijkheden binnen de teams vastgesteld", measure: "Voor ieder team zijn taken, verantwoordelijkheden en bevoegdheden vastgelegd", quarter: 2, from: "Rollen en verantwoordelijkheden per team vastgesteld" },
  { objective: "1.D", title: "Nieuwe teamstructuur geïmplementeerd", measure: "Medewerkers zijn ondergebracht in de vastgestelde teamstructuur en verantwoordelijkheden zijn belegd", quarter: 3 },
  { objective: "1.D", title: "Afbouwplan voor structurele externe inhuur vastgesteld", measure: "Plan met gewenste afbouw, benodigde interne expertises en financiële gevolgen beschikbaar", quarter: 3, from: "Afbouwplan voor structurele externe inhuur vastgesteld" },
  { objective: "1.E", title: "Overlegstructuur Digitale Informatie vastgesteld", measure: "Overzicht van alle structurele overleggen, inclusief doel, deelnemers, frequentie en eigenaar", quarter: 1, from: "Overlegstructuur van Digitale Informatie ingericht" },
  { objective: "1.E", title: "Werkoverleggen per team gestructureerd en ingericht", measure: "Alle teams hebben een structureel werkoverleg met een duidelijk doel en vaste agenda", quarter: 1 },
  { objective: "1.E", title: "Interne besluitvorming en escalatie helder belegd", measure: "Vastgelegd welke onderwerpen op welk niveau worden besproken en wie bevoegd is besluiten te nemen", quarter: 2 },
  { objective: "1.E", title: "Uniforme afspraken over verslaglegging, acties en opvolging in gebruik", measure: "Alle structurele werkoverleggen hanteren uniforme afspraken over acties, besluiten en eigenaarschap", quarter: 2 },
  { objective: "1.E", title: "Uniforme werkafspraken binnen Digitale Informatie vastgesteld", measure: "Werkafspraken vastgesteld en gedeeld met alle medewerkers", quarter: 2, from: "Uniforme werkafspraken vastgesteld en gedeeld" },
  { objective: "1.E", title: "Overlegstructuur geëvalueerd en verbeterd", measure: "Effectiviteit, toegevoegde waarde en overlegbelasting geëvalueerd en waar nodig aangepast", quarter: 3 },
];

/** Teambrede doelstellingen die leeg raken; alleen gearchiveerd als er echt geen actieve resultaten meer onder hangen. */
export const P1_ARCHIVE_IF_EMPTY = ["T4.A", "T6.A"];
