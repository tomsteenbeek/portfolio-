"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { navFor } from "@/config/navigation";
import { NavChip } from "@/components/layout/sidebar";

export type Crumb = { label: string; href?: string };

/** Paginakop. Toont automatisch hetzelfde icoon en dezelfde kleur als het menu-item van deze pagina. */
export function PageHeader({ title, description, crumbs = [], actions, meta, accent }: {
  title: ReactNode; description?: ReactNode; crumbs?: Crumb[]; actions?: ReactNode; meta?: ReactNode; accent?: string;
}) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const nav = navFor(pathname, search);
  const color = accent ?? nav?.item.dot ?? nav?.group.color;
  return (
    <div className="mb-6">
      {crumbs.length > 0 && (
        <nav aria-label="Kruimelpad" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1 text-[13px] text-muted">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5" />}
                {c.href ? <Link className="hover:text-ink hover:underline" href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 max-w-3xl items-start gap-3">
          {nav && color && <span className="mt-0.5 hidden sm:block"><NavChip icon={nav.item.dot ? "Landmark" : nav.item.icon} color={color} size="lg" active /></span>}
          <div className="min-w-0">
            {nav && <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: nav.group.color }}>{nav.group.label}{nav.item.step ? ` · niveau ${nav.item.step}` : ""}</div>}
            <h1 className="text-[26px] font-semibold leading-tight">{title}</h1>
            {description && <p className="mt-1.5 text-[15px] text-muted">{description}</p>}
            {meta && <div className="mt-2 flex flex-wrap gap-2">{meta}</div>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 no-print">{actions}</div>}
      </div>
    </div>
  );
}
