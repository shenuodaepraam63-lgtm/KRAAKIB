import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Instagram, Facebook, Music2, Mail, Phone, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/storefront/reveal";
import { getSettings, settingValue } from "@/server/services/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contact" });
  const settings = await getSettings();

  const whatsapp = settingValue(settings, "whatsapp_number", locale);
  const channels = [
    {
      Icon: MessageCircle,
      title: t("whatsapp"),
      body: t("whatsappBody"),
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      value: `+${whatsapp}`,
      tone: "bg-turquoise/25",
      cta: t("startChat"),
    },
    {
      Icon: Instagram,
      title: t("instagram"),
      body: t("instagramBody"),
      href: settingValue(settings, "instagram_url", locale),
      value: "@kraakib",
      tone: "bg-pink/30",
      cta: "Instagram",
    },
    {
      Icon: Facebook,
      title: t("facebook"),
      body: t("facebookBody"),
      href: settingValue(settings, "facebook_url", locale),
      value: "KRAAKIB",
      tone: "bg-lavender/25",
      cta: "Facebook",
    },
    {
      Icon: Music2,
      title: t("tiktok"),
      body: t("tiktokBody"),
      href: settingValue(settings, "tiktok_url", locale),
      value: "@kraakib",
      tone: "bg-cream",
      cta: "TikTok",
    },
  ].filter((c) => Boolean(c.href));

  return (
    <div className="container-page py-10 md:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl text-teal-900 sm:text-5xl">{t("title")}</h1>
        <p className="mt-3 text-sm text-muted sm:text-base">{t("subtitle")}</p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {channels.map(({ Icon, title, body, href, value, tone, cta }, i) => (
          <Reveal key={title} delay={i * 0.06}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-start gap-4 rounded-card border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${tone} text-teal-900`}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg text-teal-900">{title}</h2>
                <p className="text-sm text-muted">{body}</p>
                <p className="mt-2 text-xs font-semibold text-teddy">{value}</p>
                <span className="mt-2 inline-block text-[11px] font-bold uppercase tracking-widest text-teal-800 group-hover:underline">
                  {cta}
                </span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-card border border-line bg-white p-5">
          <Phone className="mb-2 size-4 text-teddy" />
          <h3 className="text-sm font-semibold text-teal-900">{t("phone")}</h3>
          <p className="mt-1 text-sm text-muted" dir="ltr">
            {settingValue(settings, "contact_phone", locale)}
          </p>
        </div>
        <div className="rounded-card border border-line bg-white p-5">
          <Mail className="mb-2 size-4 text-teddy" />
          <h3 className="text-sm font-semibold text-teal-900">{t("email")}</h3>
          <p className="mt-1 break-all text-sm text-muted">
            {settingValue(settings, "contact_email", locale)}
          </p>
        </div>
        <div className="rounded-card border border-line bg-white p-5">
          <Clock className="mb-2 size-4 text-teddy" />
          <h3 className="text-sm font-semibold text-teal-900">{t("hours")}</h3>
          <p className="mt-1 text-sm text-muted">{t("hoursValue")}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-card bg-cream p-6">
          <h2 className="text-xl text-teal-900">{t("shippingTitle")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-teal-900/75">
            {settingValue(settings, "shipping_note", locale)}
          </p>
          <p className="mt-2 text-xs text-teal-900/60">
            {settingValue(settings, "delivery_estimate", locale)}
          </p>
        </div>
        <div className="flex flex-col justify-center rounded-card bg-teal-900 p-6 text-cream">
          <h2 className="text-xl text-cream">{t("ctaTitle")}</h2>
          <p className="mt-2 text-sm text-cream/70">{t("ctaBody")}</p>
          <Button asChild variant="accent" className="mt-4 w-fit">
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" />
              {t("startChat")}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
