/**
 * Momentopname van het jaarplan als zelfstandig HTML-bestand (geen scripts, geen databasetoegang),
 * om te delen met collega's. Pure functie: alle gegevens komen als invoer binnen.
 */
export type ExportPart = {
  key: string; kind: "strat" | "team"; label: string; ambition: string | null;
  objectives: { id: string; code: string; title: string }[];
};
export type ExportMeasurable = {
  id: string; title: string; measure: string | null; target: string | null; status: string; owner_names: string[]; objective_id: string | null;
  planned: { id: string; year: number; quarter: number; status: string }[];
};
export type ExportResult = { id: string; title: string; year: number; quarter: number; status: string; owner_name: string | null; objective_id: string | null; partKey: string };
export type ExportInput = { year: number; exportedAt: Date; parts: ExportPart[]; measurables: ExportMeasurable[]; results: ExportResult[] };

const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const CSS = `
:root{color-scheme:light;--ink:#1d2939;--muted:#5b6676;--line:#dde3ea;--soft:#f4f6f9;--brand:#1f5fa8;--team:#7a4fb3;--ok:#1e7a46}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1100px;margin:0 auto;padding:32px 20px 60px}h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:36px 0 8px;padding-top:12px;border-top:3px solid var(--line)}
h2.strat{border-color:var(--brand)}h2.team{border-color:var(--team)}h3{font-size:15px;margin:18px 0 6px}
.meta{color:var(--muted);margin:0 0 20px}.amb{color:var(--muted);margin:0 0 8px}.kind{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
table{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:13px}th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
th{background:var(--soft);font-weight:600;color:var(--muted);font-size:12px}.code{color:var(--muted);font-variant-numeric:tabular-nums;margin-right:4px}
.sub{display:block;color:var(--muted);font-size:12px}.q{white-space:nowrap;font-weight:600}.none{color:#98a2b3}.ok{color:var(--ok);font-weight:600}
.grid td{width:22%}.grid td:first-child{width:12%;font-weight:600}.item{display:block;margin:0 0 6px}
.summary{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 4px}.summary div{border:1px solid var(--line);border-radius:8px;padding:8px 14px;min-width:110px}
.summary b{display:block;font-size:20px}.note{margin-top:40px;color:var(--muted);font-size:12px}
@media print{main{padding:0}h2{break-before:auto}tr{break-inside:avoid}}
@media (max-width:640px){table{font-size:12px}th,td{padding:5px}}`;

export function buildPlanHtml(d: ExportInput): string {
  const { year } = d;
  const date = d.exportedAt.toLocaleString("nl-NL", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Amsterdam" });
  const inYear = d.results.filter((r) => r.year === year && r.status !== "Vervallen");
  const plannedIds = new Set(d.measurables.flatMap((m) => m.planned.map((p) => p.id)));
  const owners = (m: ExportMeasurable) => (m.owner_names.length ? m.owner_names.map(esc).join(", ") : `<span class="none">Nog niet toegewezen</span>`);
  const planned = (m: ExportMeasurable) => {
    const ps = m.planned.filter((p) => p.year === year);
    if (!ps.length) return `<span class="none">Nog niet gepland</span>`;
    return ps.map((p) => `<span class="q">Q${p.quarter}</span> <span class="${p.status === "Behaald" ? "ok" : "sub"}" style="display:inline">${esc(p.status)}</span>`).join("<br>");
  };
  const perQ = [1, 2, 3, 4].map((q) => inYear.filter((r) => r.quarter === q));
  const achieved = inYear.filter((r) => r.status === "Behaald").length;

  const grid = `<table class="grid"><caption class="kind" style="text-align:left;padding:4px 0">Wat leveren we wanneer op (geplande resultaten ${year})</caption>
<thead><tr><th>Onderdeel</th>${[1, 2, 3, 4].map((q) => `<th>Q${q} ${year}</th>`).join("")}</tr></thead><tbody>${d.parts.map((p) => {
    const rows = inYear.filter((r) => r.partKey === p.key);
    if (!rows.length) return "";
    return `<tr><td>${esc(p.label)}</td>${[1, 2, 3, 4].map((q) => `<td>${rows.filter((r) => r.quarter === q).map((r) =>
      `<span class="item">${esc(r.title)}<span class="sub">${r.owner_name ? esc(r.owner_name) : "Geen eigenaar"} · ${esc(r.status)}</span></span>`).join("") || `<span class="none">–</span>`}</td>`).join("")}</tr>`;
  }).join("")}</tbody></table>`;

  const sections = d.parts.map((p) => {
    const objIds = new Set(p.objectives.map((o) => o.id));
    const ms = d.measurables.filter((m) => m.objective_id && objIds.has(m.objective_id));
    const loose = inYear.filter((r) => r.partKey === p.key && !plannedIds.has(r.id));
    if (!ms.length && !loose.length && !p.objectives.length) return "";
    const objBlocks = p.objectives.map((o) => {
      const list = ms.filter((m) => m.objective_id === o.id);
      if (!list.length) return `<h3><span class="code">${esc(o.code)}</span>${esc(o.title)}</h3><p class="none">Nog geen meetbare resultaten.</p>`;
      return `<h3><span class="code">${esc(o.code)}</span>${esc(o.title)}</h3>
<table><thead><tr><th>Meetbaar resultaat</th><th>Eigenaar</th><th>Gepland ${year}</th></tr></thead><tbody>${list.map((m) =>
        `<tr><td>${esc(m.title)}${m.measure ? `<span class="sub">Meten: ${esc(m.measure)}${m.target ? ` → ${esc(m.target)}` : ""}</span>` : ""}${m.status !== "Concept" ? "" : `<span class="sub">Status: concept</span>`}</td><td>${owners(m)}</td><td>${planned(m)}</td></tr>`).join("")}</tbody></table>`;
    }).join("");
    const looseBlock = loose.length ? `<h3>Overige kwartaalresultaten</h3><table><thead><tr><th>Resultaat</th><th>Eigenaar</th><th>Gepland</th></tr></thead><tbody>${loose.map((r) =>
      `<tr><td>${esc(r.title)}</td><td>${r.owner_name ? esc(r.owner_name) : `<span class="none">Geen eigenaar</span>`}</td><td><span class="q">Q${r.quarter}</span> <span class="sub" style="display:inline">${esc(r.status)}</span></td></tr>`).join("")}</tbody></table>` : "";
    return `<section><h2 class="${p.kind}"><span class="kind">${p.kind === "strat" ? "Strategische ontwikkeling" : "Team- en afdelingsontwikkeling"}</span><br>${esc(p.label)}</h2>
${p.ambition ? `<p class="amb">${esc(p.ambition)}</p>` : ""}${objBlocks}${looseBlock}</section>`;
  }).join("\n");

  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jaarplan ${year} – Digitale Informatie</title><style>${CSS}</style></head>
<body><main>
<h1>Jaarplan ${year} – Digitale Informatie</h1>
<p class="meta">Momentopname van ${esc(date)}. Dit bestand is een kopie: wijzigingen in het dashboard zijn hierin niet zichtbaar.</p>
<div class="summary">${perQ.map((rows, i) => `<div>Q${i + 1}<b>${rows.length}</b>gepland</div>`).join("")}<div>Heel ${year}<b>${achieved} / ${inYear.length}</b>behaald</div></div>
${grid}
${sections}
<p class="note">Wat leveren we op, wanneer, en wie is ervoor verantwoordelijk. Gegenereerd vanuit het dashboard Digitale Informatie | Strategie &amp; Portfolio.</p>
</main></body></html>`;
}
