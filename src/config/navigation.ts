/**
 * Navigatie: zeven hoofdonderdelen en een afzonderlijke beheeromgeving.
 * Leesvolgorde: Dashboard → Strategie (pijlers → doelstellingen) → Portfolio (projecten) → Roadmap.
 * Subonderdelen worden pas getoond binnen het actieve onderdeel (progressive disclosure).
 * `match` = andere paden die bij dit onderdeel horen (detail- en verdiepingspagina's).
 */
export type NavItem = { label: string; href: string; icon: string; match?: string[]; dot?: string; children?: NavItem[] };
export type NavGroup = { label: string; color: string; items: NavItem[]; admin?: boolean };

export const PILLAR_NAV = [
  "Regie & organisatie", "Security, privacy & continuïteit", "Digitale basis", "Data & AI", "Informatiebeheer", "Dienstverlening & processen", "GEO",
];

/** Teams (codes gelijk aan de tabel teams; zie db/seed/data.ts). */
export const TEAM_NAV: { code: string; name: string; icon: string }[] = [
  { code: "adviseurs-architectuur", name: "Adviseurs en architectuur", icon: "Compass" },
  { code: "privacy-security", name: "Privacy & security", icon: "ShieldCheck" },
  { code: "functioneel-beheer", name: "Functioneel beheer", icon: "AppWindow" },
  { code: "data-ai", name: "Data en AI", icon: "BrainCircuit" },
  { code: "div", name: "DIV", icon: "Archive" },
  { code: "geo", name: "GEO", icon: "Map" },
];

export const NAVIGATION: NavGroup[] = [
  {
    label: "Digitale Informatie", color: "var(--brand-primary)",
    items: [
      { label: "Dashboard", href: "/", icon: "LayoutDashboard" },
      {
        label: "Strategie", href: "/strategie", icon: "Landmark", match: ["/pijlers", "/doelstellingen", "/onderwerpen", "/doelen", "/ambitie", "/bronnen"],
        children: PILLAR_NAV.map((l, i) => ({ label: l, href: `/pijlers/detail?nr=${i + 1}`, icon: "Circle", dot: `var(--pillar-${i + 1})` })),
      },
      { label: "Portfolio", href: "/portfolio", icon: "FolderKanban", match: ["/projecten"] },
      { label: "Roadmap", href: "/roadmap", icon: "GanttChart" },
      {
        label: "Teams", href: "/teams", icon: "Users",
        children: TEAM_NAV.map((t) => ({ label: t.name, href: `/teams/detail?team=${t.code}`, icon: t.icon })),
      },
      { label: "Capaciteit", href: "/capaciteit", icon: "Gauge" },
      { label: "Rapportage", href: "/rapportage", icon: "FileBarChart", match: ["/kpis", "/risicos", "/besluiten", "/jaarplan"] },
    ],
  },
  {
    label: "Beheer", color: "var(--text-muted)", admin: true,
    items: [{ label: "Beheeromgeving", href: "/beheer", icon: "Settings2", match: ["/planning", "/team", "/bijdragen", "/zoeken"] }],
  },
];

/** Menu-item en groep die bij een pad (en eventuele zoekparameters) horen. */
export function navFor(pathname: string, search = ""): { item: NavItem; group: NavGroup; parent?: NavItem } | null {
  const path = pathname.replace(/\/$/, "") || "/";
  const full = path + (search ? (search.startsWith("?") ? search : `?${search}`) : "");
  let best: { item: NavItem; group: NavGroup; parent?: NavItem; score: number } | null = null;
  const consider = (item: NavItem, group: NavGroup, parent?: NavItem) => {
    const [p, q] = item.href.split("?");
    let score = -1;
    if (q) { if (full.startsWith(`${p}?`) && new URLSearchParams(search).toString().split("&").includes(q)) score = 1000; }
    else {
      for (const m of [p, ...(item.match ?? [])]) {
        const hit = m === "/" ? path === "/" : path === m || path.startsWith(m + "/");
        if (hit) score = Math.max(score, m.length);
      }
    }
    if (score >= 0 && (!best || score > best.score)) best = { item, group, parent, score };
  };
  for (const group of NAVIGATION) for (const item of group.items) { consider(item, group); for (const c of item.children ?? []) consider(c, group, item); }
  const b = best as { item: NavItem; group: NavGroup; parent?: NavItem } | null;
  return b && { item: b.item, group: b.group, parent: b.parent };
}
