import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSettings } from "@/server/services/settings";
import { txt } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "policies" });
  return { title: t("title") };
}

export default async function PoliciesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "policies" });
  const settings = await getSettings();
  const T = (key: string, fallback = "") => txt(settings, key, locale, fallback);

  const sections = [
    {
      id: "shipping",
      title: t("shipping"),
      body: T("policy_shipping", t("shippingBody")),
    },
    { id: "returns", title: t("returns"), body: T("policy_returns", t("returnsBody")) },
    { id: "privacy", title: t("privacy"), body: T("policy_privacy", t("privacyBody")) },
    { id: "terms", title: t("terms"), body: T("policy_terms", t("termsBody")) },
  ];

  return (
    <div className="shell py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow mb-2">
          {t("lastUpdated")}: {new Date().getFullYear()}
        </p>
        <h1 className="section-title text-[2.3rem] md:text-[3rem]">{t("title")}</h1>

        <nav className="border-line mt-7 flex flex-wrap gap-x-6 gap-y-2 border-y py-3">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-muted hover:text-ink text-[10.5px] font-semibold tracking-[0.16em] uppercase transition"
            >
              {s.title}
            </a>
          ))}
        </nav>

        <div className="divide-line mt-4 divide-y">
          {sections.map(({ id, title, body }, i) => (
            <section key={id} id={id} className="scroll-mt-32 py-8">
              <p className="eyebrow mb-2">0{i + 1}</p>
              <h2 className="text-ink text-[1.45rem] leading-snug font-extrabold">
                {title}
              </h2>
              <p className="text-ink-soft mt-3 text-[13.5px] leading-loose">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
