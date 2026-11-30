"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { navFor, type NavGroup, type NavItem } from "@/config/navigation";
import { BRAND } from "@/config/brand";
import { cn } from "@/components/ui/cn";

const KEY = "di.sidebar.collapsed";
export const iconFor = (name: string) => (Icons as unknown as Record<string, Icons.LucideIcon>)[name] ?? Icons.Circle;

/** Icoon-tegel; gebruikt in de paginakop en op enkele overzichten. */
export function NavChip({ icon, color, size = "sm", active }: { icon: string; color: string; size?: "sm" | "lg"; active?: boolean }) {
  const Icon = iconFor(icon);
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-md", size === "lg" ? "h-10 w-10" : "h-6 w-6")}
      style={{ background: active ? color : `color-mix(in srgb, ${color} 12%, transparent)`, color: active ? "white" : color }}>
      <Icon className={size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5"} />
    </span>
  );
}

/** Rustige hoofdnavigatie: zeven onderdelen; subonderdelen alleen binnen het actieve onderdeel; beheer apart onderaan. */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { try { setCollapsed(localStorage.getItem(KEY) === "1"); } catch {} }, []);
  useEffect(() => setMobileOpen(false), [pathname, search]);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem(KEY, c ? "0" : "1"); } catch {} return !c; });

  const cur = navFor(pathname, search);
  const activeTop = cur?.parent ?? cur?.item;

  const link = (item: NavItem, sub = false) => {
    const active = sub ? cur?.item.href === item.href : activeTop?.href === item.href;
    const Icon = iconFor(item.icon);
    return (
      <Link href={item.href} title={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined}
        className={cn("relative flex items-center gap-2.5 rounded-md",
          sub ? "ml-7 py-1 pl-2 pr-2 text-[13px]" : "px-2.5 py-2 text-[14px]",
          active && !sub ? "bg-sidebar-active font-semibold text-sidebar-active-fg" : active ? "font-semibold text-sidebar-active-fg" : "text-sidebar-fg hover:bg-surface-muted",
          collapsed && "lg:justify-center lg:px-0")}>
        {sub ? (item.dot ? <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.dot }} /> : <Icon aria-hidden className="h-3.5 w-3.5 shrink-0 text-sidebar-muted" />)
          : <Icon aria-hidden className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "text-sidebar-muted")} />}
        <span className={cn("truncate", collapsed && "lg:sr-only")}>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <button type="button" className="fixed left-3 top-3 z-40 rounded-md border border-line bg-surface p-2 text-ink shadow-card lg:hidden no-print"
        aria-label={mobileOpen ? "Menu sluiten" : "Menu openen"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((o) => !o)}>
        {mobileOpen ? <Icons.X className="h-5 w-5" /> : <Icons.PanelLeftOpen className="h-5 w-5" />}
      </button>
      <aside className={cn("sidebar no-print fixed inset-y-0 left-0 z-30 flex flex-col border-r border-line bg-sidebar text-sidebar-fg transition-[width,transform] duration-150",
        collapsed ? "lg:w-[64px]" : "lg:w-[240px]", "w-[264px]", mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")} aria-label="Hoofdnavigatie">
        <div className={cn("border-b border-line px-4 py-3 shrink-0", collapsed && "lg:px-2")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.logoUrl} alt={BRAND.organisation} className={cn("h-9 w-auto max-w-full object-contain", collapsed && "lg:hidden")} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.markUrl} alt={BRAND.organisation} className={cn("mx-auto hidden h-9 w-auto object-contain", collapsed && "lg:block")} />
          <div className={cn("mt-2 leading-tight", collapsed && "lg:hidden")}>
            <div className="text-[14px] font-semibold text-sidebar-active-fg">{BRAND.appName}</div>
            <div className="text-[12px] text-sidebar-muted">Jaarplan 2027</div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto py-3" aria-label="Onderdelen">
          {groups.map((g) => (
            <div key={g.label} className={cn("px-2", g.admin && "mt-auto border-t border-line pt-3")}>
              {g.admin && <div className={cn("px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted", collapsed && "lg:sr-only")}>{g.label}</div>}
              <ul className="space-y-0.5">
                {g.items.map((item) => (
                  <li key={item.href}>
                    {link(item)}
                    {item.children && !collapsed && activeTop?.href === item.href && (
                      <ul className="mb-1 mt-0.5 space-y-0.5" aria-label={`${item.label}: onderdelen`}>
                        {item.children.map((c) => <li key={c.href}>{link(c, true)}</li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <button type="button" onClick={toggle} className="hidden lg:flex items-center gap-2 border-t border-line px-4 h-11 text-[13px] text-sidebar-muted hover:text-ink"
          aria-label={collapsed ? "Zijbalk uitklappen" : "Zijbalk inklappen"} aria-expanded={!collapsed}>
          {collapsed ? <Icons.PanelLeftOpen className="h-4 w-4 mx-auto" /> : <><Icons.PanelLeftClose className="h-4 w-4" /> Inklappen</>}
        </button>
      </aside>
      {mobileOpen && <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden />}
      <div aria-hidden className={cn("hidden lg:block shrink-0 transition-[width] no-print", collapsed ? "w-[64px]" : "w-[240px]")} />
    </>
  );
}
