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

/** Gekleurde icoon-tegel; dezelfde tegel staat in de paginakop. */
export function NavChip({ icon, color, size = "sm", active }: { icon: string; color: string; size?: "sm" | "lg"; active?: boolean }) {
  const Icon = iconFor(icon);
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-md", size === "lg" ? "h-10 w-10" : "h-6 w-6")}
      style={{ background: active ? color : `color-mix(in srgb, ${color} 13%, transparent)`, color: active ? "white" : color }}>
      <Icon className={size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5"} />
    </span>
  );
}

export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(KEY) === "1"); } catch {}
  }, []);
  useEffect(() => setMobileOpen(false), [pathname, search]);

  const toggle = () => {
    setCollapsed((c) => {
      try { localStorage.setItem(KEY, c ? "0" : "1"); } catch {}
      return !c;
    });
  };
  const current = navFor(pathname, search)?.item.href;
  const inTree = (item: NavItem) => current === item.href || (item.children ?? []).some((c) => c.href === current);

  const link = (item: NavItem, g: NavGroup, sub = false) => {
    const active = current === item.href;
    return (
      <Link
        href={item.href}
        title={collapsed ? item.label : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex items-center gap-2.5 rounded-md text-[14px]",
          sub ? "ml-[18px] py-1 pl-4 pr-2 text-[13px]" : "px-2 py-1.5",
          active ? "bg-sidebar-active font-semibold text-sidebar-active-fg" : "text-sidebar-fg hover:bg-surface-muted",
          collapsed && "lg:justify-center lg:px-0",
        )}
      >
        {sub ? <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.dot }} />
          : g.stepper && item.step ? (
            <span aria-hidden className="relative z-10 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
              style={{ background: inTree(item) ? g.color : `color-mix(in srgb, ${g.color} 13%, var(--surface))`, color: inTree(item) ? "white" : g.color }}>{item.step}</span>
          ) : <NavChip icon={item.icon} color={g.color} active={active} />}
        <span className={cn("min-w-0 flex-1", collapsed && "lg:sr-only")}>
          <span className="block truncate">{item.label}</span>
          {item.hint && <span className="block truncate text-[11px] font-normal text-sidebar-muted">{item.hint}</span>}
        </span>
      </Link>
    );
  };

  return (
    <>
      <button
        type="button"
        className="fixed left-3 top-3 z-40 rounded-md border border-line bg-surface p-2 text-ink shadow-card lg:hidden no-print"
        aria-label={mobileOpen ? "Menu sluiten" : "Menu openen"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((o) => !o)}
      >
        {mobileOpen ? <Icons.X className="h-5 w-5" /> : <Icons.PanelLeftOpen className="h-5 w-5" />}
      </button>
      <aside
        className={cn(
          "sidebar no-print fixed inset-y-0 left-0 z-30 flex flex-col border-r border-line bg-sidebar text-sidebar-fg transition-[width,transform] duration-150",
          collapsed ? "lg:w-[64px]" : "lg:w-[264px]",
          "w-[280px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        aria-label="Hoofdnavigatie"
      >
        <div className={cn("border-b border-line px-4 py-3 shrink-0", collapsed && "lg:px-2")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.logoUrl} alt={BRAND.organisation} className={cn("h-9 w-auto max-w-full object-contain", collapsed && "lg:hidden")} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.markUrl} alt={BRAND.organisation} className={cn("mx-auto hidden h-9 w-auto object-contain", collapsed && "lg:block")} />
          <div className={cn("mt-2 leading-tight", collapsed && "lg:hidden")}>
            <div className="text-[14px] font-semibold text-sidebar-active-fg">{BRAND.appName}</div>
            <div className="text-[12px] text-sidebar-muted">{BRAND.appSubtitle}</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3" aria-label="Modules">
          {groups.map((g) => (
            <div key={g.label} className="mb-3">
              <div className={cn("flex items-center gap-2 px-4 pb-1 text-[11px] font-semibold uppercase tracking-wider", collapsed && "lg:sr-only")} style={{ color: g.color }}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: g.color }} />{g.label}
                {g.stepper && <span className="ml-auto text-[10px] font-medium normal-case tracking-normal text-sidebar-muted">↓ steeds dieper</span>}
              </div>
              <ul className={cn("relative mx-2", g.stepper && !collapsed && "before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-[2px] before:rounded-full before:bg-[var(--nav-strategy)]/20")}>
                {g.items.map((item) => (
                  <li key={item.href}>
                    {link(item, g)}
                    {item.children && !collapsed && (
                      <ul className="mb-1 mt-0.5" aria-label={`${item.label} afzonderlijk`}>
                        {item.children.map((c) => <li key={c.href}>{link(c, g, true)}</li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <button
          type="button"
          onClick={toggle}
          className="hidden lg:flex items-center gap-2 border-t border-line px-4 h-11 text-[13px] text-sidebar-muted hover:text-ink"
          aria-label={collapsed ? "Zijbalk uitklappen" : "Zijbalk inklappen"}
          aria-expanded={!collapsed}
        >
          {collapsed ? <Icons.PanelLeftOpen className="h-4 w-4 mx-auto" /> : <><Icons.PanelLeftClose className="h-4 w-4" /> Inklappen</>}
        </button>
      </aside>
      {mobileOpen && <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden />}
      <SidebarSpacer collapsed={collapsed} />
    </>
  );
}

function SidebarSpacer({ collapsed }: { collapsed: boolean }) {
  return <div aria-hidden className={cn("hidden lg:block shrink-0 transition-[width] no-print", collapsed ? "w-[64px]" : "w-[264px]")} />;
}
