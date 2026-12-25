"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, Search, Heart, X, ChevronDown, House } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitch } from "./locale-switch";
import { CartBadge } from "./cart-badge";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favorites";

interface HeaderProps {
  locale: string;
  announcement: string;
  brand: string;
  categories: { slug: string; name: string }[];
}

export function SiteHeader({ locale, announcement, brand, categories }: HeaderProps) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const favoriteCount = useFavoritesStore((s) => s.ids.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/shop", label: tc("shop") },
    { href: "/about", label: tc("about") },
    { href: "/contact", label: tc("contact") },
    { href: "/policies", label: tc("policies") },
  ];

  return (
    <header className="sticky top-0 z-40">
      {/* announcement */}
      <div className="text-cream bg-[linear-gradient(90deg,var(--color-teal-900),var(--color-teal-800))]">
        <div className="shell flex h-9 items-center justify-center overflow-hidden text-center text-[10.5px] font-semibold tracking-[0.16em] uppercase">
          <span className="truncate">{announcement}</span>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-line bg-white/92 shadow-[0_18px_40px_-34px_rgba(42,15,27,0.5)] backdrop-blur-md"
            : "bg-paper/80 border-transparent backdrop-blur-sm"
        )}
      >
        {/* row 1 — brand centred on desktop */}
        <div className="shell relative flex h-16 items-center justify-between gap-3 md:h-[4.75rem]">
          <div className="flex items-center gap-2 lg:flex-1">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="text-ink hover:bg-pink-soft inline-flex size-10 items-center justify-center rounded-full transition lg:hidden"
                  aria-label={t("openMenu")}
                >
                  <Menu className="size-5" strokeWidth={1.5} />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-paper p-6">
                {/* start-aligned so the globe never collides with the
                    absolute close button on the opposite (end) side */}
                <div className="flex items-center gap-3 pe-12">
                  <SheetTitle className="eyebrow">{brand}</SheetTitle>
                  <LocaleSwitch />
                </div>
                <nav className="mt-6 flex flex-col">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="border-line text-ink border-b py-3 text-lg"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-6">
                  <p className="eyebrow mb-2">{tc("categories")}</p>
                  <div className="flex flex-col">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/collections/${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="border-line/60 text-muted border-b py-2.5 text-sm"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="mt-auto pt-6">
                  <p className="eyebrow">{tc("tagline")}</p>
                </div>
              </SheetContent>
            </Sheet>

            <nav className="hidden items-center gap-7 lg:flex">
              <Link
                href="/shop"
                className="text-ink hover:bg-pink-soft rounded-full px-4 py-2 text-[12px] font-bold tracking-[0.12em] transition"
              >
                {tc("shop")}
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setShopOpen(true)}
                onMouseLeave={() => setShopOpen(false)}
              >
                <button
                  type="button"
                  className="text-ink hover:bg-pink-soft flex items-center gap-1 rounded-full px-4 py-2 text-[12px] font-bold tracking-[0.12em] transition"
                  onClick={() => setShopOpen((v) => !v)}
                >
                  {tc("categories")}
                  <ChevronDown className="size-3" strokeWidth={1.5} />
                </button>
                {shopOpen && (
                  <div className="border-line absolute start-0 top-full z-50 min-w-56 rounded-[1.25rem] border bg-white p-2 shadow-[0_30px_60px_-40px_rgba(42,15,27,0.5)]">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/collections/${c.slug}`}
                        className="text-ink-soft hover:bg-pink-soft block rounded-xl px-3 py-2 text-sm font-medium transition"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </div>

          <Link
            href="/"
            aria-label={`${brand} — home`}
            className="flex flex-col items-center"
          >
            <span className="text-ink font-[family-name:var(--font-display)] text-[1.5rem] font-extrabold tracking-[0.2em] md:text-[1.75rem]">
              {brand}
            </span>
            <span className="text-muted mt-0.5 hidden text-[8.5px] tracking-[0.34em] uppercase sm:block">
              {tc("tagline")}
            </span>
          </Link>

          <div className="flex items-center justify-end gap-1 lg:flex-1">
            <Link
              href="/"
              aria-label={tc("home")}
              className="text-ink hover:bg-pink-soft inline-flex size-10 items-center justify-center rounded-full transition"
            >
              <House className="size-[18px]" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={tc("search")}
              className="text-ink hover:bg-pink-soft inline-flex size-10 items-center justify-center rounded-full transition"
            >
              {searchOpen ? (
                <X className="size-[18px]" strokeWidth={1.5} />
              ) : (
                <Search className="size-[18px]" strokeWidth={1.5} />
              )}
            </button>
            <Link
              href="/favorites"
              aria-label={t("favorites")}
              className="text-ink hover:bg-pink-soft relative hidden size-10 items-center justify-center rounded-full transition sm:inline-flex"
            >
              <Heart className="size-[18px]" strokeWidth={1.5} />
              {favoriteCount > 0 && (
                <span className="text-cream absolute end-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-teal-700 text-[8px] font-bold">
                  {favoriteCount}
                </span>
              )}
            </Link>
            <LocaleSwitch className="ms-1" />
            <CartBadge />
          </div>
        </div>

        {searchOpen && (
          <div className="border-line border-t bg-white/95 backdrop-blur">
            <form action={`/${locale}/shop`} className="shell flex gap-2 py-3">
              <input
                name="q"
                autoFocus
                placeholder={tc("search")}
                className="border-line-strong placeholder:text-muted bg-cream-50 h-12 w-full rounded-full border px-5 text-sm outline-none focus:border-teal-700"
              />
              <button
                type="submit"
                className="text-cream shrink-0 rounded-full bg-teal-700 px-6 text-[11px] font-bold tracking-[0.14em] uppercase transition hover:bg-teal-800"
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
