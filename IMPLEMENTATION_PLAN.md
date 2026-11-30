# Implementatieplan

## Varianten

- **`main`**: statische site op GitHub Pages + Supabase, demo zonder login (wens opdrachtgever, november 2026).
- **`server-versie`**: Next.js-server met Entra ID-voorbereiding en Docker; basis voor gemeentelijke productie.

## Vereenvoudiging (november 2026)

Op verzoek van de opdrachtgever is `main` teruggebracht tot: dashboard per pijler, onderwerpen als werk in uitvoering
(geen status of volwassenheid; velden omschrijving, wat valt eronder, doel, aandachtspunten; één eigenaar als vrije tekst),
KPI's (koppelbaar aan pijler en onderwerp), projecten/initiatieven (link naar Planner, trekker, status, einddatum),
Prioritering, Jaarplan en Roadmap. Geen rollen. Overige modules (deepdive, besluiten, risico's, formatie, capaciteit,
kanban, beheer, import) staan nog op de branch `server-versie`; de databasetabellen bestaan nog.

## Aanpassingen (november 2026, tweede ronde)

- Prioritering verwijderd uit `main` (tabellen blijven bestaan; code staat op `server-versie`).
- Teamleden (`team_members`, migratie 0008) als keuzelijst voor eigenaar (onderwerp, KPI) en trekker (project), met de
  vaste keuzes *Geen persoon beschikbaar* en *Geen capaciteit (nog niet toe te wijzen)*. Namen worden niet in de seed
  opgenomen maar via een SQL-script in Supabase of het scherm Team.
- Ambities 2027 per kwartaal (`pillars.ambition_q1..q4`).
- Projecten uit het I&A-bord (Planner) met `planner_task_id`, zodat een herhaalde import bijwerkt.
- Visueler dashboard: pijlerkleuren, eigenaarschap per pijler, teambelasting, kwartaalmatrix, status en einddatums.

## Interactief jaarplan (december 2026, vijfde ronde)

Op verzoek van de opdrachtgever is de applicatie verder vereenvoudigd: geen project- of portfoliobeheer meer, maar sturen op
resultaten per kwartaal (migratie 0011, alleen toevoegingen).

- Twee gelijkwaardige ontwikkelrichtingen: strategische ontwikkeling (7 pijlers) en team- en afdelingsontwikkeling (6 thema's,
  beheerbaar; geen achtste pijler). Eén tabel `objectives` en één tabel `quarter_results` voor beide.
- Kwartaalresultaten met status, succescriteria, verantwoordelijke, betrokken teams, focus (max. 5 per kwartaal) en historie van doorschuiven.
- Navigatie: Dashboard, Strategie, Teamontwikkeling, Jaarplan, Voortgang, Beheer.
- Verwijderd uit de gebruikersomgeving: Portfolio, roadmap, teampagina's, rapportage, planning van onderwerpen, het oude
  jaarplanmodule (versies) en de perspectiefkeuze. Projectgegevens blijven bewaard en zijn als archief bereikbaar in Beheer.
- Eenmalige omzetting: teamresultaten werden doelstellingen onder een thema; ingevulde kwartaalambities per pijler werden kwartaalresultaten.

## Herontwerp (november 2026, vierde ronde)

Analyse, ontwerp en voorstel staan in het document *Herontwerp dashboard Digitale Informatie – analyse en plan*.
Gerealiseerd (migratie 0010, alleen toevoegingen):

- Navigatie in zeven onderdelen + aparte Beheeromgeving; perspectiefkeuze Strategisch / Tactisch / Team.
- 28 strategische doelstellingen (4 per pijler, akkoord opdrachtgever) met alle 122 onderwerpen gekoppeld; de 41
  concept-doelstellingen zijn meetbare resultaten onder de doelstellingen (via hun onderwerp).
- Centraal portfolio met prioriteit (Now/Next/Later/On hold/Afgerond/Niet uitvoeren, eerste waarde afgeleid uit de status),
  gezondheid met probleem/impact/actie/wie/wanneer en datum laatste beoordeling, focus (max. 5), bijdragende teams, mijlpalen.
- Integrale roadmap, uniforme pijlerpagina met tabs, teampagina's, capaciteit (ramingen per team/kwartaal/Run-Improve-Transform),
  managementrapportage, risico- en besluitenregister.
- Formulieren behouden de invoer na een validatiefout.

Nog open: login en autorisaties (besluit opdrachtgever: voorlopig zonder login), formatieplaatsen invoeren, KPI's opstellen.

## Aanpassingen (november 2026, derde ronde)

- Menu herschikt: Strategie (pijlers → onderwerpen → projecten, als genummerde stappen), Doelen & sturing, Teams, Mensen.
  Elke sectie heeft een eigen kleur en icoon; de paginakop toont automatisch hetzelfde icoon en dezelfde kleur.
- Teams (migratie 0009) met koppeling van medewerkers, onderwerpen, projecten en doelstellingen.
- Ambitieniveau 1–5 (nu → gewenst) per pijler en onderwerp; pagina Ambitie met de beweging uit het M&I-rapport.
- Meetbare doelstellingen (indicator, nulmeting, streefwaarde, termijn, status, KPI) met bronnen (A3, M&I, medewerkersinput)
  en soort ‘Team & ontwikkeling’ voor POP-gesprekken, opleiding, zichtbaarheid en teamuitje.
- Bijdragen: per medewerker en doelstelling ‘kan’ en ‘wil’.
- Planningsbord: onderwerpen per kwartaal schuiven (slepen of keuzelijst); onderwerpen verplaatsen naar een andere pijler (nieuw nummer).
- KPI's krijgen een afstemmingsstatus (Concept, In overleg, Vastgesteld).

## Fasering en status (oorspronkelijk)

### Fase 1 – Fundament ✅
- Analyse: lege projectdirectory; geen bestaande architectuur of huisstijlbestanden.
- Next.js 15 + TypeScript + Tailwind v4, PostgreSQL-schema met migraties, RLS, audit, seed.
- Ontwikkel-login (fictieve gebruikers per rol), Entra ID-voorbereiding (OIDC).
- Inklapbare sidebar conform navigatiestructuur, breadcrumbs, globale zoekfunctie, herbruikbare componenten.

### Fase 2 – Strategische inventarisatie ✅
- Managementdashboard (KPI-kaarten, 7 pijlerkaarten, grafieken, risico's, deadlines, besluiten, tekorten) + directieweergave.
- Pijlerdetail met alle gevraagde onderdelen (tabbladen), bewerkbaar.
- Totale inventarisatie: zoeken, sorteren, filteren, groeperen, kolommen, inline bewerken, bulkacties, toevoegen,
  dupliceren, archiveren, export, opgeslagen weergaven, paginering.
- Onderwerpdetail: bewerken, deepdive (15 vragen), volwassenheid (met historie), markeringen, bronnen/oorspronkelijke
  input, opmerkingen, historie; samenvoegen, splitsen, bundelen, omzetten naar project.
- Deepdive-module per pijler: doorlopen, autosave, snel toevoegen, goedkeuren, niet-relevant, maturity gap, hervatten,
  presentatiemodus.
- Import (Excel/CSV/JSON) met preview, kolomkoppeling, duplicaatdetectie en bevestiging.

### Fase 3 – Gezamenlijke prioritering ✅
- Configureerbaar model met specifieke rubric per criterium, versiebeheer, som = 100% (UI + database).
- Sessies (naam, omschrijving, items, deelnemers, periode, status, modelversie), blind individueel beoordelen (in database
  afgedwongen), revisies, resultaten (gemiddelde, mediaan, min/max, spreiding, n, onderbouwingen, verschillen per
  discipline, mate van overeenstemming), consensus, definitieve vaststelling met verplichte motivering, presentatiemodus.
- Markeringen verplicht/urgent met onderbouwing; beschermd tegen uitsluiten op score.
- Haalbaarheidsbeoordeling (7 dimensies, blokkerende tekorten) en interactieve matrix.
- Besluitenregister met koppelingen; uitgestelde/afgewezen initiatieven zichtbaar.

### Fase 4 – Projectportfolio en jaarplan (basis werkend)
Gereed: programma's, projecten met tabbladen (overzicht, planning, team, financiën, risico's, acties, besluiten, voortgang),
stoplichten, kanban (drag-and-drop + toetsenbord), afhankelijkheden (cyclusdetectie, conflictsignalering), jaarplan
(configureerbaar jaar, statussen, versies, initiatieven toevoegen, print), Gantt-roadmap (drag-and-drop, filters,
mijlpalen, wettelijke deadlines, gepland vs vastgesteld).
Vervolg: afhankelijkheidspijlen in de Gantt, programma-mijlpalen in roadmap, rapportagetemplates in gemeentelijke opmaak.

### Fase 5 – Formatie en capaciteit (basis werkend)
Gereed: posities (formatie, bezetting, vacature, inhuur), scenario's (FTE, kosten, verschillen, ontbrekende expertise,
kwetsbaarheden), organogram, reguliere werkzaamheden, configureerbare rekenaannames, vastgestelde capaciteitsplanning,
heatmap per kwartaal × discipline, scenario-doorrekening, uitvoerbaarheid initiatieven.
Vervolg: capaciteit per medewerker en per pijler, competentieniveaus per positie (UI voor `position_skills`), budgetregels-UI.

### Fase 6 – Verdere professionalisering (basis werkend)
Gereed: risicoregister met 5×5-matrix (configureerbare drempels), KPI's met metingen en trend, leveranciers, wet- en
regelgeving, exports (Excel/CSV/JSON/print-PDF) voor alle gevraagde rapportages, directieweergave.
Vervolg: risicomaatregelen-UI, notificaties per e-mail/Teams, nonce-CSP, rate limiting, toegankelijkheidsaudit,
Playwright-testsuite in CI, opschoontaken bewaartermijnen.

## Testen

- Unit: prioriteit, statistiek, haalbaarheid, capaciteit (`tests/*.test.ts`).
- Integratie (database): RLS per rol, blind stemmen, constraints, audit, onveranderlijke input (`tests/rls.integration.test.ts`).
- Handmatig/E2E uitgevoerd tijdens ontwikkeling: alle pagina's per rol; volledige prioriteringsflow; deepdive-autosave;
  inline bewerken; import medewerkersinput; export; project → kanban → roadmap.

## Openstaande keuzes voor de opdrachtgever

1. Huisstijl verifiëren bij Communicatie: officiële kleurcodes, lettertype, vectorlogo en gebruiksregels (nu afgeleid uit het presentatiesjabloon).
2. Hostingomgeving en toetsing (CISO/FG) vóór gebruik met echte gegevens.
3. Bevestigen of de 122 onderwerpen (i.p.v. 120) correct zijn.
4. Excel met oorspronkelijke medewerkersinput importeren (Beheer → Import en export).
5. Vaststellen bewaartermijnen voor auditlog en gearchiveerde gegevens.
