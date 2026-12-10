import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/storefront/mascot";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Mascot size={150} floating />
      <h1 className="text-ink mt-6 text-4xl">404</h1>
      <p className="text-ink mt-4 text-base font-medium">{t("title")}</p>
      <p className="text-muted mt-2 max-w-sm text-sm leading-relaxed">{t("body")}</p>
      <Button asChild className="mt-6">
        <Link href="/shop">{t("cta")}</Link>
      </Button>
    </div>
  );
}
