import { describe, expect, it } from "vitest";
import { pageKey } from "../src/lib/site-export-key";

const O = "https://voorbeeld.github.io", B = "/portfolio-", base = `${O}/portfolio-/strategie/`;
describe("pageKey", () => {
  it("normaliseert basispad, slotstreep en volgorde van parameters", () => {
    expect(pageKey("/portfolio-/pijlers/detail/?nr=1", base, B, O)).toBe("/pijlers/detail?nr=1");
    expect(pageKey("/pijlers/detail?nr=1", base, "", O)).toBe("/pijlers/detail?nr=1");
    expect(pageKey("/portfolio-/jaarplan/?weergave=jaar&jaar=2027", base, B, O)).toBe("/jaarplan?jaar=2027&weergave=jaar");
    expect(pageKey("/portfolio-/", base, B, O)).toBe("/");
    expect(pageKey("../teamontwikkeling/", base, B, O)).toBe("/teamontwikkeling");
  });
  it("geeft null voor externe links", () => {
    expect(pageKey("https://example.org/x", base, B, O)).toBeNull();
  });
});
