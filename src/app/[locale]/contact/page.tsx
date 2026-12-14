import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  Instagram,
  Facebook,
  Music2,
  Mail,
  Phone,
  Clock,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/storefront/reveal";
import { getSettings, settingValue } from "@/server/services/settings";
import { txt } from "@/lib/content";
import { WhatsappLink } from "@/components/storefront/whatsapp-link";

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
  const T = (key: string, fallback = "") => txt(settings, key, locale, fallback);
  const channels = [
    {
      Icon: MessageCircle,
      title: T("contact_whatsapp_title", t("whatsapp")),
      body: T("contact_whatsapp_body", t("whatsappBody")),
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      value: `+${whatsapp}`,
      cta: t("startChat"),
      source: "contact" as const,
    },
    {
      Icon: Instagram,
      title: T("contact_instagram_title", t("instagram")),
      body: T("contact_instagram_body", t("instagramBody")),
      href: settingValue(settings, "instagram_url", locale),
      value: settingValue(settings, "contact_instagram_handle", locale),
      cta: "Instagram",
    },
    {
      Icon: Facebook,
      title: T("contact_facebook_title", t("facebook")),
      body: T("contact_facebook_body", t("facebookBody")),
      href: settingValue(settings, "facebook_url", locale),
      value: settingValue(settings, "contact_facebook_name", locale),
      cta: "Facebook",
    },
    {
      Icon: Music2,
      title: T("contact_tiktok_title", t("tiktok")),
      body: T("contact_tiktok_body", t("tiktokBody")),
      href: settingValue(settings, "tiktok_url", locale),
      value: settingValue(settings, "contact_tiktok_handle", locale),
      cta: "TikTok",
    },
  ].filter((c) => Boolean(c.href));

  return (
    <div>
      <div className="shell py-12 text-center md:py-16">
        <p className="eyebrow mb-2">{T("brand_name", "Karakeeb")}</p>
        <h1 className="display-xl text-ink text-[2.6rem] uppercase md:text-[3.8rem]">
          {T("contact_title", t("title"))}
        </h1>
        <p className="text-muted mx-auto mt-3 max-w-md text-[13px]">
          {T("contact_subtitle", t("subtitle"))}
        </p>
      </div>

      <div className="shell border-line bg-line grid gap-px border-y sm:grid-cols-2">
        {channels.map(({ Icon, title, body, href, value, cta, source }, i) => {
          const cardClass =
            "group bg-paper flex h-full items-start gap-4 p-6 transition hover:bg-white md:p-8";
          const inner = (
            <>
              <Icon className="text-teddy mt-0.5 size-5 shrink-0" strokeWidth={1.4} />
              <div className="min-w-0">
                <h2 className="text-ink text-[15px] font-medium">{title}</h2>
                <p className="text-muted mt-1 text-[12.5px] leading-relaxed">{body}</p>
                <p className="text-ink-soft mt-3 text-[11px] tracking-[0.16em] uppercase">
                  {value}
                </p>
                <span className="border-ink/30 text-ink group-hover:border-ink mt-2 inline-block border-b pb-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase transition">
                  {cta}
                </span>
              </div>
            </>
          );
          return (
            <Reveal key={title} delay={i * 0.05}>
              {source === "contact" ? (
                <WhatsappLink number={whatsapp} source="contact" className={cardClass}>
                  {inner}
                </WhatsappLink>
              ) : (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClass}
                >
                  {inner}
                </a>
              )}
            </Reveal>
          );
        })}
      </div>

      <div className="shell border-line bg-line grid gap-px border-b py-0 md:grid-cols-3">
        <div className="bg-paper p-6 md:p-8">
          <Phone className="text-teddy mb-2 size-4" strokeWidth={1.4} />
          <h3 className="eyebrow">{t("phone")}</h3>
          <p className="text-ink mt-1.5 text-[13px]" dir="ltr">
            {settingValue(settings, "contact_phone", locale)}
          </p>
        </div>
        <div className="bg-paper p-6 md:p-8">
          <Mail className="text-teddy mb-2 size-4" strokeWidth={1.4} />
          <h3 className="eyebrow">{t("email")}</h3>
          <p className="text-ink mt-1.5 text-[13px] break-all">
            {settingValue(settings, "contact_email", locale)}
          </p>
        </div>
        <div className="bg-paper p-6 md:p-8">
          <Clock className="text-teddy mb-2 size-4" strokeWidth={1.4} />
          <h3 className="eyebrow">{t("hours")}</h3>
          <p className="text-ink mt-1.5 text-[13px]">
            {settingValue(settings, "contact_hours", locale) || t("hoursValue")}
          </p>
        </div>
      </div>

      <div className="shell grid gap-4 py-12 md:grid-cols-2 md:py-16">
        <div className="border-line border bg-white p-7">
          <p className="eyebrow mb-2">{t("shippingTitle")}</p>
          <p className="text-ink-soft text-[13px] leading-relaxed">
            {settingValue(settings, "shipping_note", locale)}
          </p>
          <p className="text-muted mt-3 text-[12px]">
            {settingValue(settings, "delivery_estimate", locale)}
          </p>
        </div>
        <div className="text-cream flex flex-col justify-center bg-teal-900 p-7">
          <p className="eyebrow !text-turquoise mb-2">{T("brand_name", "Karakeeb")}</p>
          <h2 className="display-md text-cream">{t("ctaTitle")}</h2>
          <p className="text-cream/65 mt-2 text-[13px]">{t("ctaBody")}</p>
          <Button asChild variant="cream" className="mt-5 w-fit">
            <WhatsappLink number={whatsapp} source="contact">
              <MessageCircle className="size-3.5" />
              {t("startChat")}
            </WhatsappLink>
          </Button>
        </div>
      </div>
    </div>
  );
}
