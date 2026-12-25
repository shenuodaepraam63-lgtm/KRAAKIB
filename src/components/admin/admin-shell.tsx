"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpLeft,
  ChevronLeft,
  ExternalLink,
  FolderOpen,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Package,
  ReceiptText,
  Settings,
  ShieldCheck,
  Type,
  X,
} from "lucide-react";
import { signOutAdmin } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "إدارة المتجر",
    links: [
      { href: "/admin", label: "نظرة عامة", Icon: LayoutDashboard },
      { href: "/admin/products", label: "المنتجات", Icon: Package },
      { href: "/admin/categories", label: "الأقسام", Icon: FolderTree },
      { href: "/admin/collections", label: "المجموعات", Icon: FolderOpen },
      { href: "/admin/orders", label: "الطلبات", Icon: ReceiptText },
    ],
  },
  {
    title: "المحتوى",
    links: [
      { href: "/admin/content/texts", label: "نصوص الموقع", Icon: Type },
      { href: "/admin/content/banners", label: "البانرات", Icon: Images },
      {
        href: "/admin/content/testimonials",
        label: "آراء العملاء",
        Icon: MessageSquareQuote,
      },
      { href: "/admin/content/media", label: "مكتبة الصور", Icon: FolderOpen },
    ],
  },
  {
    title: "المتابعة",
    links: [
      { href: "/admin/visits", label: "الزيارات", Icon: Activity },
      { href: "/admin/subscribers", label: "المشتركون", Icon: Mail },
      { href: "/admin/errors", label: "بلاغات الموقع", Icon: AlertTriangle },
    ],
  },
  {
    title: "النظام",
    links: [
      { href: "/admin/settings", label: "الإعدادات", Icon: Settings },
      { href: "/admin/security", label: "الأمان", Icon: ShieldCheck },
    ],
  },
];

const ALL_LINKS = GROUPS.flatMap((group) => group.links);

export function AdminShell({
  session,
  whatsappNumber,
  children,
}: {
  session: { email: string; role: string };
  whatsappNumber?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const currentPage =
    [...ALL_LINKS]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) =>
        item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href)
      ) ?? ALL_LINKS[0];
  const initials = session.email.slice(0, 1).toUpperCase();

  const navigation = (
    <nav aria-label="القائمة الرئيسية" className="space-y-6">
      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="mb-2 px-3 text-[10px] font-bold tracking-[0.14em] text-white/40">
            {group.title}
          </h2>
          <div className="space-y-1">
            {group.links.map(({ href, label, Icon }) => {
              const active =
                href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-colors",
                    active
                      ? "bg-white text-teal-950 shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-[17px] shrink-0",
                      active ? "text-teal-700" : "text-white/45 group-hover:text-white/80"
                    )}
                  />
                  <span className="flex-1">{label}</span>
                  {active && <ChevronLeft className="size-3.5 text-teal-700" />}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </nav>
  );

  const account = (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
      <div className="flex items-center gap-3">
        <span className="bg-pink-soft flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-teal-800">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-white">{session.email}</p>
          <p className="mt-0.5 text-[10px] text-white/45">
            {session.role === "owner" ? "المالك" : "مدير المتجر"}
          </p>
        </div>
      </div>
      <form action={signOutAdmin} className="mt-3">
        <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 transition hover:border-white/20 hover:bg-white/10 hover:text-white">
          <LogOut className="size-3.5" /> تسجيل الخروج
        </button>
      </form>
    </div>
  );

  return (
    <div className="text-ink min-h-screen bg-[var(--color-cream-50)]">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[276px] flex-col bg-[var(--color-teal-900)] px-4 py-5 text-white lg:flex">
        <Link href="/admin" className="mb-7 flex items-center gap-3 px-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-lg font-black text-teal-900">
            ك
          </span>
          <span>
            <span className="block font-[family-name:var(--font-display)] text-xl leading-none tracking-wide">
              Karakeeb
            </span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.18em] text-white/45">
              STORE MANAGEMENT
            </span>
          </span>
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto px-1">{navigation}</div>
        <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
          <Link
            href="/ar"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="size-3.5" /> عرض المتجر
            </span>
            <ArrowUpLeft className="size-3.5" />
          </Link>
          {account}
        </div>
      </aside>

      <div className="min-h-screen lg:pr-[276px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
                aria-label="فتح القائمة"
              >
                <Menu className="size-[18px]" />
              </button>
              <div className="min-w-0">
                <div className="hidden items-center gap-2 text-[10px] font-semibold text-slate-400 sm:flex">
                  <span>لوحة التحكم</span>
                  <ChevronLeft className="size-3" />
                  <span className="text-teal-800">{currentPage.label}</span>
                </div>
                <p className="truncate text-sm font-bold text-slate-800 sm:mt-0.5">
                  {currentPage.label}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 sm:inline-flex">
                <span className="size-1.5 rounded-full bg-emerald-500" /> لوحة المتجر
              </span>
              <a
                href={
                  whatsappNumber ? `https://wa.me/${whatsappNumber}` : "https://wa.me/"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--color-pink-soft)] px-3 text-xs font-bold text-[var(--color-teal-800)] transition hover:bg-[var(--color-pink)]"
              >
                <MessageCircle className="size-4" />
                <span className="hidden sm:inline">واتساب</span>
              </a>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 xl:px-9">
          {children}
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(86vw,320px)] flex-col overflow-y-auto bg-[var(--color-teal-900)] px-4 py-5 text-white shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-lg font-black text-teal-900">
                  ك
                </span>
                <span className="font-[family-name:var(--font-display)] text-xl">
                  Karakeeb
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="إغلاق"
                className="flex size-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1">{navigation}</div>
            <div className="mt-5 border-t border-white/10 pt-4">{account}</div>
          </aside>
        </div>
      )}
    </div>
  );
}
