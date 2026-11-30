import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Archive, BrainCircuit, Compass, GraduationCap, HandHelping, Handshake, HeartHandshake, Map, Megaphone, Server, ShieldCheck, UsersRound, Workflow, type LucideIcon } from "lucide-react";

export const PILLAR_ICON: Record<number, LucideIcon> = { 1: Compass, 2: ShieldCheck, 3: Server, 4: BrainCircuit, 5: Archive, 6: HandHelping, 7: Map };
export const THEME_ICON: Record<string, LucideIcon> = { T1: GraduationCap, T2: Megaphone, T3: Handshake, T4: Workflow, T5: HeartHandshake, T6: UsersRound };
export const themeColor = (i: number) => (i % 2 ? "color-mix(in srgb, var(--nav-people) 80%, var(--pillar-4))" : "var(--nav-people)");
export const firstSentence = (s: string | null | undefined) => (s ? (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim() : "");

/** Banner met kleurverloop, voor dashboard en landingspagina's. */
export function Hero({ eyebrow, title, text, from, to, children, corner }: { eyebrow: string; title: string; text?: string; from: string; to: string; children?: ReactNode; corner?: ReactNode }) {
  return (
    <header className="relative overflow-hidden rounded-2xl px-6 py-8 text-white shadow-card sm:px-10 sm:py-10"
      style={{ background: `linear-gradient(120deg, ${from} 0%, color-mix(in srgb, ${from} 65%, ${to}) 60%, ${to} 100%)` }}>
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10" />
      <div className="relative max-w-3xl">
        <div className="text-[12px] font-semibold uppercase tracking-[0.15em] text-white/80">{eyebrow}</div>
        <h1 className="mt-2 text-[28px] font-semibold leading-tight !text-white sm:text-[34px]">{title}</h1>
        {text && <p className="mt-2 text-[16px] text-white/90">{text}</p>}
        {children && <div className="no-print mt-6 flex flex-wrap gap-2">{children}</div>}
      </div>
      {corner && <div className="no-print absolute right-4 top-4 hidden gap-2 sm:flex [&_button]:border-white/50 [&_button]:bg-white/10 [&_button]:text-white">{corner}</div>}
    </header>
  );
}

export function HeroLink({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  return primary
    ? <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-primary hover:bg-white/90">{children} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
    : <Link href={href} className="rounded-full border border-white/60 px-4 py-2 text-[14px] font-medium text-white hover:bg-white/10">{children}</Link>;
}

/** Tegel voor een pijler of ontwikkelthema: kleurvlak met icoon, naam, tekst en een voettekst. */
export function Tile({ href, color, Icon, eyebrow, title, text, footer, children }: {
  href: string; color: string; Icon: LucideIcon; eyebrow: string; title: string; text?: string; footer: ReactNode; children?: ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:-translate-y-0.5">
        <div className="relative flex h-20 items-end px-4 pb-3" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, white))` }}>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/90">{eyebrow}</span>
          <Icon className="absolute right-4 top-3 h-9 w-9 text-white/90" aria-hidden strokeWidth={1.6} />
        </div>
        <div className="flex flex-1 flex-col px-4 py-3">
          <h3 className="text-[16px] font-semibold leading-snug group-hover:text-primary">{title}</h3>
          {text && <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted">{text}</p>}
          {children}
          <span className="mt-auto flex items-center justify-between gap-2 pt-3 text-[12px] text-muted">
            <span>{footer}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden style={{ color }} />
          </span>
        </div>
      </Link>
    </li>
  );
}
