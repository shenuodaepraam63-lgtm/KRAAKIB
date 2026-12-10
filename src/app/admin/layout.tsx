import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import "@fontsource/lateef/400.css";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource-variable/manrope";
import "../globals.css";

export const metadata: Metadata = {
  title: "KRAAKIB Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-cream-50 text-ink antialiased">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
