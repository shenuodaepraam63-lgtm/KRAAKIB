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
  Type,
  MessageSquareQuote,
  FolderOpen,
  ShieldCheck,
  Eye,
  AlertTriangle,
  Mail,
  ReceiptText,
} from "lucide-react";
import { signOutAdmin } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "نظرة عامة", Icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", Icon: Package },
  { href: "/admin/orders", label: "الطلبات", Icon: ReceiptText },
  { href: "/admin/collections", label: "الكولكشنات", Icon: FolderTree },
  { href: "/admin/content/texts", label: "نصوص الموقع", Icon: Type },
  { href: "/admin/content/banners", label: "الصور والبانرات", Icon: Images },
  {
    href: "/admin/content/testimonials",
    label: "آراء العملاء",
    Icon: MessageSquareQuote,
  },
  { href: "/admin/content/media", label: "مكتبة الصور", Icon: FolderOpen },
  { href: "/admin/errors", label: "مشاكل الموقع", Icon: AlertTriangle },
  { href: "/admin/visits", label: "الزيارات", Icon: Eye },
  { href: "/admin/subscribers", label: "المشتركين", Icon: Mail },
  { href: "/admin/settings", label: "الإعدادات", Icon: Settings },
  { href: "/admin/security", label: "الأمان", Icon: ShieldCheck },
];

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
              "flex items-center gap-3 rounded-none px-3 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-turquoise text-ink shadow-soft"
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
          <p className="text-cream font-[family-name:var(--font-display)] text-lg tracking-[0.2em]">
            Karakeeb
          </p>
          <p className="text-turquoise/80 text-[10px] tracking-[0.24em] uppercase">
            Admin panel
          </p>
        </div>
        {nav}
        <div className="border-cream/15 space-y-2 border-t pt-4">
          <p className="text-turquoise text-[10px] font-bold tracking-widest uppercase">
            {session.role}
          </p>
          <Link
            href="/ar"
            target="_blank"
            className="text-cream/60 hover:text-cream flex items-center gap-2 text-[11px]"
          >
            <ExternalLink className="size-3" /> عرض المتجر
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="border-cream/20 text-cream/80 hover:bg-cream/10 mt-2 flex w-full items-center gap-2 rounded-none border px-3 py-2 text-xs font-semibold transition"
            >
              <LogOut className="size-3.5" /> تسجيل الخروج
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-line sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-white/90 px-4 backdrop-blur lg:h-16 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="border-line text-ink inline-flex size-9 items-center justify-center rounded-full border lg:hidden"
              aria-label="القائمة"
            >
              <Menu className="size-4" />
            </button>
            <p className="text-ink text-sm font-semibold">لوحة إدارة كراكيب</p>
          </div>
          <a
            href={whatsappNumber ? `https://wa.me/${whatsappNumber}` : "#"}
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
            <p className="text-cream font-[family-name:var(--font-display)] text-lg tracking-[0.2em]">
              Karakeeb
            </p>
            {nav}
            <form action={signOutAdmin} className="border-cream/15 border-t pt-4">
              <button
                type="submit"
                className="border-cream/20 text-cream/80 flex w-full items-center gap-2 rounded-none border px-3 py-2 text-xs font-semibold"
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
