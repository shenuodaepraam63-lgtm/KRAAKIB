"use client";

import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Header() {
  const totalItems = useCartStore((s) => s.totalItems());
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "الرئيسية" },
    { href: "/products", label: "المنتجات" },
    { href: "/about", label: "من نحن" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-border shadow-soft">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-accent text-lg font-bold shadow-glow">
            K
          </div>
          <div className="leading-tight">
            <div className="font-bold text-primary text-lg tracking-wide group-hover:text-accent transition-colors">
              KRAAKIB
            </div>
            <div className="text-[10px] text-muted -mt-0.5">Handmade Store</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-ink hover:text-accent font-medium transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Cart + Mobile menu */}
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="relative p-2 rounded-full hover:bg-page transition-colors"
            aria-label="السلة"
          >
            <ShoppingBag className="w-6 h-6 text-primary" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent text-primary text-xs font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            className="md:hidden p-2 rounded-full hover:bg-page"
            onClick={() => setOpen(!open)}
            aria-label="القائمة"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 bg-white border-t border-border",
          open ? "max-h-48" : "max-h-0"
        )}
      >
        <nav className="flex flex-col px-4 py-3 gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="py-2.5 px-3 rounded-lg hover:bg-page text-ink font-medium"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
