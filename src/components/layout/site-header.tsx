"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, Search, Heart, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Logo } from "./logo";
import { LocaleSwitch } from "./locale-switch";
import { CartBadge } from "./cart-badge";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favorites";

interface HeaderProps {
  locale: string;
  announcement: string;
  categories: { slug: string; name: string }[];
}

export function SiteHeader({ locale, announcement, categories }: HeaderProps) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const favoriteCount = useFavoritesStore((s) => s.ids.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/", label: tc("home") },
    { href: "/shop", label: tc("shop") },
    { href: "/about", label: tc("about") },
    { href: "/contact", label: tc("contact") },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-teal-900 text-cream">
        <div className="container-page flex h-9 items-center justify-center overflow-hidden text-center text-[11px] font-medium tracking-wide sm:text-xs">
          <span className="truncate">{announcement}</span>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-line bg-cream-50/95 shadow-soft backdrop-blur"
            : "border-transparent bg-cream-50/80 backdrop-blur"
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-20">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-teal-900/15 text-teal-900 lg:hidden"
                  aria-label={t("openMenu")}
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="p-6">
                <SheetTitle className="font-[family-name:var(--font-display)] text-2xl text-teal-900">
                  KRAAKIB
                </SheetTitle>
                <nav className="mt-6 flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                        pathname === item.href
                          ? "bg-teal-900 text-cream"
                          : "text-teal-900 hover:bg-cream"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-6 border-t border-line pt-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted">
                    {tc("categories")}
                  </p>
                  <div className="flex flex-col gap-1">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/category/${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-cream hover:text-teal-900"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="mt-auto border-t border-line pt-4">
                  <LocaleSwitch />
                </div>
              </SheetContent>
            </Sheet>

            <Logo locale={locale} />
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-semibold transition",
                  pathname === item.href
                    ? "text-teal-900"
                    : "text-muted hover:text-teal-900"
                )}
              >
                {item.label}
                {pathname === item.href && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-teddy" />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={tc("search")}
              className="inline-flex size-10 items-center justify-center rounded-full border border-teal-900/15 bg-white/70 text-teal-900 transition hover:bg-cream"
            >
              {searchOpen ? <X className="size-[18px]" /> : <Search className="size-[18px]" />}
            </button>
            <Link
              href="/favorites"
              aria-label={t("favorites")}
              className="relative hidden size-10 items-center justify-center rounded-full border border-teal-900/15 bg-white/70 text-teal-900 transition hover:bg-cream sm:inline-flex"
            >
              <Heart className="size-[18px]" />
              {favoriteCount > 0 && (
                <span className="absolute -top-1 -end-1 flex min-w-5 items-center justify-center rounded-full bg-pink px-1 text-[10px] font-bold text-teal-900">
                  {favoriteCount}
                </span>
              )}
            </Link>
            <LocaleSwitch className="hidden md:inline-flex" />
            <CartBadge />
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-cream-50/95 backdrop-blur">
            <form action={`/${locale}/shop`} className="container-page flex gap-2 py-3">
              <input
                name="q"
                autoFocus
                placeholder={tc("search")}
                className="h-11 w-full rounded-full border border-line bg-white px-5 text-sm outline-none focus:border-teal-700"
              />
              <button
                type="submit"
                className="h-11 shrink-0 rounded-full bg-teal-900 px-6 text-sm font-semibold text-cream"
              >
                {tc("search")}
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
