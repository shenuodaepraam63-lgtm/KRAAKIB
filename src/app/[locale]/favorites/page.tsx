import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FavoritesView } from "@/components/favorites/favorites-view";
import { getProducts } from "@/server/services/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });
  return { title: t("favorites"), robots: { index: false } };
}

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "nav" });
  const { items } = await getProducts({ limit: 48 });

  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="mb-8 text-3xl text-teal-900 sm:text-4xl">{t("favorites")}</h1>
      <FavoritesView products={items} />
    </div>
  );
}
