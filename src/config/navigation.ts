/**
 * Navigatie. Leesvolgorde van boven naar beneden en steeds een niveau dieper:
 * pijlers → onderwerpen → projecten. Elke groep heeft een eigen kleur; dezelfde kleur
 * en hetzelfde icoon staan in de paginakop, zodat menu en pagina's bij elkaar horen.
 */
export type NavItem = { label: string; href: string; icon: string; step?: number; hint?: string; dot?: string; children?: NavItem[] };
export type NavGroup = { label: string; color: string; stepper?: boolean; items: NavItem[] };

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
    label: "Overzicht", color: "var(--nav-overview)",
    items: [{ label: "Dashboard", href: "/", icon: "LayoutDashboard" }],
  },
  {
    label: "Strategie", color: "var(--nav-strategy)", stepper: true,
    items: [
      {
        label: "Pijlers", href: "/pijlers", icon: "Landmark", step: 1, hint: "7 strategische pijlers",
        children: PILLAR_NAV.map((l, i) => ({ label: l, href: `/pijlers/detail?nr=${i + 1}`, icon: "Circle", dot: `var(--pillar-${i + 1})` })),
      },
      { label: "Onderwerpen", href: "/onderwerpen", icon: "Table2", step: 2, hint: "per pijler" },
      { label: "Projecten & initiatieven", href: "/projecten", icon: "FolderKanban", step: 3, hint: "per onderwerp en pijler" },
    ],
  },
  {
    label: "Doelen & sturing", color: "var(--nav-goals)",
    items: [
      { label: "Doelstellingen", href: "/doelen", icon: "Goal" },
      { label: "Ambitie: van → naar", href: "/ambitie", icon: "TrendingUp" },
      { label: "KPI's", href: "/kpis", icon: "Target" },
      { label: "Planning per kwartaal", href: "/planning", icon: "Columns3" },
      { label: "A3-jaarplan & M&I", href: "/bronnen", icon: "FileText" },
      { label: "Jaarplan", href: "/jaarplan", icon: "CalendarRange" },
      { label: "Roadmap", href: "/roadmap", icon: "Map" },
    ],
  },
  {
    label: "Teams", color: "var(--nav-teams)",
    items: TEAM_NAV.map((t) => ({ label: t.name, href: `/teams/detail?team=${t.code}`, icon: t.icon })),
  },
  {
    label: "Mensen", color: "var(--nav-people)",
    items: [
      { label: "Medewerkers", href: "/team", icon: "Users" },
      { label: "Bijdragen: kan & wil", href: "/bijdragen", icon: "HandHeart" },
    ],
  },
];

/** Menu-item en groep die bij een pad (en eventuele zoekparameters) horen. */
export function navFor(pathname: string, search = ""): { item: NavItem; group: NavGroup } | null {
  const path = pathname.replace(/\/$/, "") || "/";
  const full = path + (search ? (search.startsWith("?") ? search : `?${search}`) : "");
  let best: { item: NavItem; group: NavGroup; score: number } | null = null;
  for (const group of NAVIGATION) {
    for (const item of [...group.items, ...group.items.flatMap((i) => i.children ?? [])]) {
      const [p, q] = item.href.split("?");
      const exact = q ? full === `${p}?${q}` || (full.startsWith(`${p}?`) && full.includes(q)) : false;
      const prefix = !q && (p === "/" ? path === "/" : path === p || path.startsWith(p + "/"));
      const score = exact ? 1000 : prefix ? p.length : -1;
      if (score >= 0 && (!best || score > best.score)) best = { item, group, score };
    }
  }
  return best && { item: best.item, group: best.group };
}
