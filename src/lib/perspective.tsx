"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * Gebruikersperspectief: een andere weergave van dezelfde gegevens, géén autorisatie.
 * Strategisch = directie/management, Tactisch = teamleider, Team = medewerkers.
 */
export const PERSPECTIVES = [
  { key: "strategisch", label: "Strategisch", hint: "Directie en management: strategie, focus, resultaten, risico's en besluiten" },
  { key: "tactisch", label: "Tactisch", hint: "Teamleider: volledig portfolio, prioriteiten, capaciteit, gezondheid" },
  { key: "team", label: "Team", hint: "Medewerkers: waar werken we aan, waarom, en wie is verantwoordelijk" },
] as const;
export type Perspective = (typeof PERSPECTIVES)[number]["key"];

const KEY = "di.perspectief";
const Ctx = createContext<{ p: Perspective; set: (p: Perspective) => void }>({ p: "tactisch", set: () => {} });

export function PerspectiveProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Perspective>("tactisch");
  useEffect(() => {
    try { const v = localStorage.getItem(KEY); if (v && PERSPECTIVES.some((x) => x.key === v)) setP(v as Perspective); } catch {}
  }, []);
  const set = (v: Perspective) => { setP(v); try { localStorage.setItem(KEY, v); } catch {} };
  return <Ctx.Provider value={{ p, set }}>{children}</Ctx.Provider>;
}

export const usePerspective = () => useContext(Ctx);

/** Toont de inhoud alleen in de genoemde perspectieven. */
export function In({ p, children }: { p: Perspective[]; children: ReactNode }) {
  const cur = usePerspective().p;
  return p.includes(cur) ? <>{children}</> : null;
}

export function PerspectiveSwitch({ compact }: { compact?: boolean }) {
  const { p, set } = usePerspective();
  return (
    <div role="radiogroup" aria-label="Perspectief" className="inline-flex rounded-md border border-line bg-surface p-0.5 text-[12px]">
      {PERSPECTIVES.map((x) => (
        <button key={x.key} type="button" role="radio" aria-checked={p === x.key} title={x.hint} onClick={() => set(x.key)}
          className={`rounded px-2.5 py-1 font-medium ${p === x.key ? "bg-primary text-white" : "text-muted hover:text-ink"}`}>
          {compact ? x.label.slice(0, 1) : x.label}
        </button>
      ))}
    </div>
  );
}
