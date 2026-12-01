import { describe, expect, it } from "vitest";
import { buildPlanHtml } from "../src/lib/export-html";

const base = {
  year: 2027, exportedAt: new Date("2026-12-02T10:00:00Z"),
  parts: [{ key: "p1", kind: "strat" as const, label: "1. Regie & organisatie", ambition: null, objectives: [{ id: "o1", code: "1.A", title: "Koers" }] }],
  measurables: [
    { id: "g1", title: "Visie <vastgesteld>", measure: "Ja/nee", target: null, status: "Concept", owner_names: ["A. Voorbeeld"], objective_id: "o1", planned: [{ id: "r1", year: 2027, quarter: 2, status: "Niet gestart" }] },
    { id: "g2", title: "Roadmap", measure: null, target: null, status: "Concept", owner_names: [], objective_id: "o1", planned: [] },
  ],
  results: [
    { id: "r1", title: "Visie <vastgesteld>", year: 2027, quarter: 2, status: "Niet gestart", owner_name: "A. Voorbeeld", objective_id: "o1", partKey: "p1" },
    { id: "r2", title: "Los resultaat", year: 2027, quarter: 4, status: "Behaald", owner_name: null, objective_id: null, partKey: "p1" },
    { id: "r3", title: "Vervallen ding", year: 2027, quarter: 1, status: "Vervallen", owner_name: null, objective_id: null, partKey: "p1" },
  ],
};

describe("buildPlanHtml", () => {
  const html = buildPlanHtml(base);
  it("is een zelfstandig document zonder scripts", () => {
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).not.toMatch(/<script/i);
  });
  it("ontsnapt tekst uit de database", () => {
    expect(html).toContain("Visie &lt;vastgesteld&gt;");
    expect(html).not.toContain("<vastgesteld>");
  });
  it("toont eigenaar, planning en ongeplande resultaten", () => {
    expect(html).toContain("A. Voorbeeld");
    expect(html).toContain("Nog niet gepland");
    expect(html).toContain("Nog niet toegewezen");
    expect(html).toContain("Overige kwartaalresultaten");
  });
  it("telt vervallen resultaten niet mee", () => {
    expect(html).toContain("<b>1 / 2</b>behaald");
    expect(html).not.toContain("Vervallen ding");
  });
});
