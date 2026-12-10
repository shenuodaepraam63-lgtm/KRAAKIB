import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Toaster } from "sonner";
import "@fontsource/lateef/400.css";
import "@fontsource/lateef/700.css";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource-variable/manrope";
import "../globals.css";
import { routing } from "@/i18n/routing";
import { getSettings, settingValue } from "@/server/services/settings";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getCategories } from "@/server/services/catalog";
import { WhatsAppFab } from "@/components/storefront/whatsapp-fab";
import { VisitTracker } from "@/components/storefront/visit-tracker";
import { ogImageFor } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const ogImage = ogImageFor(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${t("brandLatin")} — ${t("tagline")}`,
      template: `%s · ${t("brandLatin")}`,
    },
    description: t("tagline"),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon-48.png", type: "image/png", sizes: "48x48" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: "/favicon.ico",
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      siteName: "Karakeeb",
      url: `${siteUrl}/${locale}`,
      title: `${t("brandLatin")} — ${t("tagline")}`,
      description: t("tagline"),
      images: [
        {
          // WhatsApp, Facebook and Twitter all lay the preview out as a 1.91:1
          // card. Declaring the size and type up front means the crawler knows
          // the shape without downloading the image first.
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${t("brandLatin")} — ${t("tagline")}`,
        },
      ],
      locale: locale === "ar" ? "ar_EG" : "en_EG",
      alternateLocale: locale === "ar" ? "en_EG" : "ar_EG",
    },
    twitter: {
      card: "summary_large_image",
      title: `${t("brandLatin")} — ${t("tagline")}`,
      description: t("tagline"),
      images: [ogImage],
    },
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: { ar: `${siteUrl}/ar`, en: `${siteUrl}/en` },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const announcement = settingValue(settings, "announcement_bar", locale);
  const whatsapp = settingValue(settings, "whatsapp_number", locale);

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className="bg-paper flex min-h-screen flex-col antialiased">
        {/* Pure-CSS intro curtain: paints before hydration, lifts on first frame. */}
        <div className="intro-curtain" aria-hidden />
        <NextIntlClientProvider>
          <a
            href="#main"
            className="focus:text-cream sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-teal-900 focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <SiteHeader
            locale={locale}
            announcement={announcement}
            categories={categories.map((c) => ({
              slug: c.slug,
              name: locale === "ar" ? c.name_ar : c.name_en,
            }))}
          />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} settings={settings} whatsapp={whatsapp} />
          <VisitTracker locale={locale} />
          <WhatsAppFab
            number={whatsapp}
            label={locale === "ar" ? "اطلبي على واتساب" : "Order on WhatsApp"}
          />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                borderRadius: "1rem",
                border: "1px solid #e7e3d8",
                color: "#12292d",
              },
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
