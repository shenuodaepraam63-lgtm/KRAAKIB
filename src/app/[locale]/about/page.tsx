import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Heart, Palette, Package, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Mascot } from "@/components/storefront/mascot";
import { Reveal } from "@/components/storefront/reveal";
import { getSettings, settingValue } from "@/server/services/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("title"),
    description: t("intro"),
    openGraph: { images: ["/images/hero.jpg"] },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const settings = await getSettings();
  const whatsapp = settingValue(settings, "whatsapp_number", locale);

  const steps = [
    { Icon: Palette, title: t("process1"), body: t("process1Body") },
    { Icon: Heart, title: t("process2"), body: t("process2Body") },
    { Icon: Package, title: t("process3"), body: t("process3Body") },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-cream">
        <div className="pointer-events-none absolute -end-16 -top-16 size-64 rounded-full bg-turquoise/30 blur-3xl" />
        <div className="container-page relative grid items-center gap-8 py-14 md:grid-cols-2 md:py-20">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teddy">
              <Sparkles className="size-3.5" /> {t("eyebrow")}
            </span>
            <h1 className="text-4xl text-teal-900 sm:text-5xl">{t("title")}</h1>
            <p className="max-w-lg text-base leading-relaxed text-muted">{t("intro")}</p>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border-4 border-white shadow-lift">
              <Image
                src="/images/hero.jpg"
                alt="KRAAKIB handmade pieces"
                fill
                priority
                sizes="(max-width: 768px) 90vw, 40vw"
                className="object-cover"
              />
            </div>
            <Mascot size={120} floating className="absolute -bottom-6 -start-6" />
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-start">
          <Reveal className="space-y-4">
            <h2 className="text-3xl text-teal-900">{t("storyTitle")}</h2>
            <p className="text-sm leading-loose text-muted sm:text-base">{t("storyBody")}</p>
            <h2 className="pt-4 text-3xl text-teal-900">{t("philosophyTitle")}</h2>
            <p className="text-sm leading-loose text-muted sm:text-base">
              {t("philosophyBody")}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-[2rem] border border-line bg-white p-6 shadow-card">
              <Mascot size={120} className="mx-auto" />
              <div className="mt-4 text-center">
                <h3 className="text-2xl text-teal-900">{t("ownerTitle")}</h3>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-teddy">
                  {t("ownerRole")}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{t("ownerBody")}</p>
              </div>
              <Button asChild className="mt-5 w-full" variant="accent">
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {tc("contact")}
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-14 md:py-20">
        <div className="container-page">
          <h2 className="mb-8 text-center text-3xl text-teal-900">{t("processTitle")}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(({ Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <div className="h-full rounded-card border border-line bg-page p-6">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-turquoise/25 text-teal-900">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-[11px] font-bold tracking-widest text-teddy">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg text-teal-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="rounded-[2rem] bg-teal-900 px-6 py-12 text-center">
          <h2 className="text-2xl text-cream sm:text-3xl">{tc("tagline")}</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="accent" size="lg">
              <Link href="/shop">{tc("shopNow")}</Link>
            </Button>
            <Button asChild variant="cream" size="lg">
              <Link href="/contact">{tc("contact")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
