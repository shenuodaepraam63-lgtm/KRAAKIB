import { Instagram, Facebook, MessageCircle, Mail, Music2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { settingValue } from "@/server/services/settings";
import type { SettingsMap } from "@/types/db";

export async function SiteFooter({
  locale,
  settings,
  whatsapp,
}: {
  locale: string;
  settings: SettingsMap;
  whatsapp: string;
}) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const socials = [
    { href: settingValue(settings, "instagram_url", locale), label: "Instagram", Icon: Instagram },
    { href: settingValue(settings, "facebook_url", locale), label: "Facebook", Icon: Facebook },
    { href: settingValue(settings, "tiktok_url", locale), label: "TikTok", Icon: Music2 },
    { href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`, label: "WhatsApp", Icon: MessageCircle },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="mt-20 bg-teal-900 text-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="[&_span]:text-cream [&_span.text-teddy]:text-turquoise">
            <Logo locale={locale} />
          </div>
          <p className="max-w-xs text-sm text-cream/70 leading-relaxed">{t("about")}</p>
          <div className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition hover:border-turquoise hover:text-turquoise"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-turquoise">
            {t("quickLinks")}
          </h3>
          <ul className="space-y-2 text-sm text-cream/75">
            {[
              { href: "/shop", label: tc("shop") },
              { href: "/favorites", label: tn("favorites") },
              { href: "/about", label: tc("about") },
              { href: "/contact", label: tc("contact") },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-turquoise">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-turquoise">
            {t("help")}
          </h3>
          <ul className="space-y-2 text-sm text-cream/75">
            <li>
              <Link href="/policies#shipping" className="transition hover:text-turquoise">
                {locale === "ar" ? "سياسة الشحن" : "Shipping policy"}
              </Link>
            </li>
            <li>
              <Link href="/policies#returns" className="transition hover:text-turquoise">
                {locale === "ar" ? "الاستبدال والاسترجاع" : "Returns & exchanges"}
              </Link>
            </li>
            <li>
              <Link href="/policies#privacy" className="transition hover:text-turquoise">
                {locale === "ar" ? "الخصوصية" : "Privacy"}
              </Link>
            </li>
            <li>
              <Link href="/policies#terms" className="transition hover:text-turquoise">
                {locale === "ar" ? "الشروط والأحكام" : "Terms"}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-turquoise">
            {t("follow")}
          </h3>
          <p className="flex items-center gap-2 text-sm text-cream/75">
            <MessageCircle className="size-4 text-turquoise" /> +{whatsapp}
          </p>
          <p className="flex items-center gap-2 text-sm text-cream/75">
            <Mail className="size-4 text-turquoise" />
            {settingValue(settings, "contact_email", locale)}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="rounded-full border border-cream/20 px-3 py-1 text-[11px] text-cream/70">
              {t("payment")}
            </span>
            <span className="rounded-full border border-cream/20 px-3 py-1 text-[11px] text-cream/70">
              {t("shipping")}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} KRAAKIB. {t("rights")}</p>
          <p className="flex items-center gap-1">
            {t("madeWith")} <span className="text-pink">♥</span> in Egypt
          </p>
        </div>
      </div>
    </footer>
  );
}
