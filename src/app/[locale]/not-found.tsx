import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/storefront/mascot";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Mascot size={150} floating />
      <h1 className="text-ink mt-6 text-4xl">404</h1>
      <p className="text-muted mt-2 text-sm">{t("notFound")}</p>
      <Button asChild className="mt-6">
        <Link href="/">{t("home")}</Link>
      </Button>
    </div>
  );
}
