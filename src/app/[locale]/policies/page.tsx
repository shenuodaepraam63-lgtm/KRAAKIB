import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Truck, RotateCcw, Lock, FileText } from "lucide-react";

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

  const sections = [
    { id: "shipping", Icon: Truck, title: t("shipping"), body: t("shippingBody") },
    { id: "returns", Icon: RotateCcw, title: t("returns"), body: t("returnsBody") },
    { id: "privacy", Icon: Lock, title: t("privacy"), body: t("privacyBody") },
    { id: "terms", Icon: FileText, title: t("terms"), body: t("termsBody") },
  ];

  return (
    <div className="container-page py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl text-teal-900">{t("title")}</h1>
        <p className="mt-2 text-xs uppercase tracking-widest text-muted">
          {t("lastUpdated")}: 2026
        </p>

        <nav className="mt-6 flex flex-wrap gap-2">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 transition hover:bg-cream"
            >
              {s.title}
            </a>
          ))}
        </nav>

        <div className="mt-8 space-y-4">
          {sections.map(({ id, Icon, title, body }) => (
            <section
              key={id}
              id={id}
              className="scroll-mt-28 rounded-card border border-line bg-white p-6 shadow-card"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-cream text-teal-900">
                  <Icon className="size-5" />
                </span>
                <h2 className="text-xl text-teal-900">{title}</h2>
              </div>
              <p className="mt-3 text-sm leading-loose text-muted">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
