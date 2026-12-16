import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckoutView } from "@/components/cart/checkout-view";
import { getSettings, settingNumber, settingValue } from "@/server/services/settings";
import { getGovernorateFees } from "@/server/services/governorates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout" });
  return { title: t("pageTitle"), robots: { index: false } };
}

/**
 * «إتمام الطلب» — a checkout page of its own: the bag is reviewed in /cart,
 * the delivery data and the order are completed here.
 */
export default async function CheckoutPage({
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
    <CheckoutView
      shippingFee={settingNumber(settings, "shipping_fee")}
      freeShippingThreshold={settingNumber(settings, "free_shipping_threshold")}
      shippingNote={settingValue(settings, "shipping_note", locale)}
      governorateFees={governorateFees}
    />
  );
}
