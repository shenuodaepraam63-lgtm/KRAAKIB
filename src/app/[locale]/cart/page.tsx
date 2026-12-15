import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartView } from "@/components/cart/cart-view";
import { getSettings, settingNumber, settingValue } from "@/server/services/settings";
import { getGovernorateFees } from "@/server/services/governorates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cart" });
  return { title: t("title"), robots: { index: false } };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [settings, governorateFees] = await Promise.all([
    getSettings(),
    getGovernorateFees(),
  ]);

  return (
    <CartView
      shippingFee={settingNumber(settings, "shipping_fee")}
      freeShippingThreshold={settingNumber(settings, "free_shipping_threshold")}
      shippingNote={settingValue(settings, "shipping_note", locale)}
      governorateFees={governorateFees}
    />
  );
}
