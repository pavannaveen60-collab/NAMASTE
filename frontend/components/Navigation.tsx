"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, CircleHelp, FileText, Home, Landmark, Mic2, ReceiptText, Siren, Timer,
} from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/assistant", label: "Voice assistant", icon: Mic2 },
  { href: "/bills", label: "Bills & payments", icon: ReceiptText },
  { href: "/civic", label: "Civic services", icon: Siren },
  { href: "/reminders", label: "Reminders", icon: Timer },
  { href: "/activity", label: "My activity", icon: Activity },
  { href: "/assistance", label: "Govt. & health", icon: Landmark },
];

export function Navigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="NAMASTE home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white">
              <span className="text-xl font-bold">न</span>
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight text-forest">NAMASTE</span>
              <span className="hidden text-[10px] font-medium uppercase tracking-[.15em] text-muted sm:block">Everyday, made easier</span>
            </span>
          </Link>
          <div className="hidden items-center gap-2 text-sm text-muted sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            A community-first service
          </div>
          <Link href="/assistance" className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-ink transition hover:border-forest hover:text-forest">
            <CircleHelp size={17} /> Help
          </Link>
        </div>
      </header>
      <div className="mx-auto grid min-h-[calc(100vh-68px)] max-w-7xl lg:grid-cols-[232px_1fr]">
        <aside className="hidden border-r border-slate-100 bg-white px-4 py-7 lg:block">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[.14em] text-slate-400">Your services</p>
          <nav className="space-y-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href));
              return (
                <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-emerald-50 text-forest" : "text-slate-600 hover:bg-slate-50 hover:text-forest"}`}>
                  <Icon size={18} strokeWidth={1.8} /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-10 rounded-2xl bg-canvas p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink"><FileText size={16} className="text-saffron" /> Your privacy matters</div>
            <p className="text-xs leading-5 text-muted">Demo data stays in this app. Never share passwords, OTPs, or payment details here.</p>
          </div>
        </aside>
        <main className="min-w-0 px-4 pb-24 pt-5 sm:px-7 sm:pt-6 lg:px-8 lg:pb-8 lg:pt-5">
          {children}
          <footer className="mx-auto mt-10 max-w-6xl border-t border-slate-200 py-5 text-center text-xs text-muted">
            NAMASTE is a community service prototype. Demo records are simulated and are not submitted to government agencies.
          </footer>
        </main>
        <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
          {links.slice(0, 5).map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return <Link key={href} href={href} className={`flex min-w-14 flex-col items-center gap-1 px-2 pb-2 text-[10px] font-medium ${active ? "text-forest" : "text-slate-500"}`}><Icon size={19} />{label.split(" ")[0]}</Link>;
          })}
        </nav>
      </div>
    </>
  );
}
