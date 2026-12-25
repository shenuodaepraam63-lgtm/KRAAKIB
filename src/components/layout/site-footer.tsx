import {
  Instagram,
  Facebook,
  MessageCircle,
  Music2,
  Truck,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { settingValue } from "@/server/services/settings";
import { txt } from "@/lib/content";
import type { SettingsMap } from "@/types/db";
import { WhatsappLink } from "@/components/storefront/whatsapp-link";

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
    {
      href: settingValue(settings, "instagram_url", locale),
      label: "Instagram",
      Icon: Instagram,
    },
    {
      href: settingValue(settings, "facebook_url", locale),
      label: "Facebook",
      Icon: Facebook,
    },
    { href: settingValue(settings, "tiktok_url", locale), label: "TikTok", Icon: Music2 },
    {
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      label: "WhatsApp",
      Icon: MessageCircle,
    },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="border-line bg-cream-50 mt-16 border-t">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="text-ink font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.16em] rtl:tracking-normal">
            {settingValue(settings, "brand_name", locale)}
          </p>
          <p className="eyebrow mt-1">{tc("tagline")}</p>
          <p className="text-muted mt-5 max-w-xs text-[13px] leading-relaxed">
            {t("about")}
          </p>
          <div className="mt-6 flex gap-2">
            {socials.map(({ href, label, Icon }) => {
              const iconClass =
                "border-line-strong text-ink-soft hover:text-cream inline-flex size-10 items-center justify-center rounded-full border bg-white transition hover:-translate-y-0.5 hover:border-teal-700 hover:bg-teal-700";
              // WhatsApp is the one channel worth counting, so it is tracked.
              if (label === "WhatsApp") {
                return (
                  <WhatsappLink
                    key={label}
                    number={whatsapp}
                    source="footer"
                    ariaLabel={label}
                    className={iconClass}
                  >
                    <Icon className="size-[17px]" strokeWidth={1.7} />
                  </WhatsappLink>
                );
              }
              return (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={iconClass}
                >
                  <Icon className="size-[17px]" strokeWidth={1.7} />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-4">{t("quickLinks")}</h3>
          <ul className="text-ink-soft space-y-2.5 text-[13px]">
            {[
              { href: "/shop", label: tc("shop") },
              { href: "/favorites", label: tn("favorites") },
              { href: "/about", label: tc("about") },
              { href: "/contact", label: tc("contact") },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline hover:text-ink transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4">{t("help")}</h3>
          <ul className="text-ink-soft space-y-2.5 text-[13px]">
            {[
              {
                href: "/policies#shipping",
                label: settingValue(settings, "footer_shipping_policy", locale),
              },
              {
                href: "/policies#returns",
                label: settingValue(settings, "footer_returns_policy", locale),
              },
              {
                href: "/policies#privacy",
                label: settingValue(settings, "footer_privacy_policy", locale),
              },
              {
                href: "/policies#terms",
                label: settingValue(settings, "footer_terms_policy", locale),
              },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline hover:text-ink transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4">{t("follow")}</h3>
          <WhatsappLink
            number={whatsapp}
            source="footer"
            className="link-underline text-ink inline-flex items-center gap-1.5 text-[13px] font-semibold"
            dir="ltr"
          >
            <MessageCircle className="size-3.5 text-[#25d366]" />+{whatsapp}
          </WhatsappLink>
          <p className="text-ink-soft mt-2 text-[13px]">
            {settingValue(settings, "contact_email", locale)}
          </p>

          <ul className="text-muted mt-5 space-y-2.5 text-[12px] leading-relaxed">
            <li className="flex items-start gap-2">
              <Truck className="text-gold mt-0.5 size-3.5 shrink-0" />
              <span>{settingValue(settings, "shipping_note", locale)}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="text-gold mt-0.5 size-3.5 shrink-0" />
              <span>
                {settingValue(settings, "footer_delivery_note", locale) ||
                  settingValue(settings, "delivery_estimate", locale)}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="text-gold mt-0.5 size-3.5 shrink-0" />
              <span>{settingValue(settings, "footer_cod_note", locale)}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-line border-t">
        <div className="shell text-muted flex flex-col items-center justify-between gap-2 py-5 text-[10.5px] tracking-[0.16em] uppercase sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settingValue(settings, "brand_name", locale)} —{" "}
            {t("rights")}
          </p>
          <p className="flex items-center gap-2">
            {t("payment")} <span className="text-line-strong">·</span> {t("shipping")}
          </p>
        </div>
      </div>
    </footer>
  );
}
