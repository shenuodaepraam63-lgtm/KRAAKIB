"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Images,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { signOutAdmin } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "نظرة عامة", Icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", Icon: Package },
  { href: "/admin/categories", label: "الأقسام", Icon: FolderTree },
  { href: "/admin/content", label: "المحتوى", Icon: Images },
  { href: "/admin/settings", label: "الإعدادات", Icon: Settings },
];

export function AdminShell({
  session,
  children,
}: {
  session: { email: string; role: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-turquoise text-teal-900 shadow-soft"
                : "text-cream/70 hover:bg-cream/10 hover:text-cream"
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 bg-teal-900 p-5 lg:flex">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg tracking-[0.2em] text-cream">
            KRAAKIB
          </p>
          <p className="text-[10px] uppercase tracking-[0.24em] text-turquoise/80">
            Admin panel
          </p>
        </div>
        {nav}
        <div className="space-y-2 border-t border-cream/15 pt-4">
          <p className="truncate text-[11px] text-cream/60">{session.email}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-turquoise">
            {session.role}
          </p>
          <Link
            href="/ar"
            target="_blank"
            className="flex items-center gap-2 text-[11px] text-cream/60 hover:text-cream"
          >
            <ExternalLink className="size-3" /> عرض المتجر
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="mt-2 flex w-full items-center gap-2 rounded-xl border border-cream/20 px-3 py-2 text-xs font-semibold text-cream/80 transition hover:bg-cream/10"
            >
              <LogOut className="size-3.5" /> تسجيل الخروج
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur lg:h-16 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-teal-900 lg:hidden"
              aria-label="القائمة"
            >
              <Menu className="size-4" />
            </button>
            <p className="text-sm font-semibold text-teal-900">لوحة إدارة كراكيب</p>
          </div>
          <a
            href="https://wa.me/201552992003"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700"
          >
            <MessageCircle className="size-3.5" /> واتساب
          </a>
        </header>

        <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-teal-950/50 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 end-0 flex w-72 flex-col gap-6 bg-teal-900 p-5">
            <p className="font-[family-name:var(--font-display)] text-lg tracking-[0.2em] text-cream">
              KRAAKIB
            </p>
            {nav}
            <form action={signOutAdmin} className="border-t border-cream/15 pt-4">
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded-xl border border-cream/20 px-3 py-2 text-xs font-semibold text-cream/80"
              >
                <LogOut className="size-3.5" /> تسجيل الخروج
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
