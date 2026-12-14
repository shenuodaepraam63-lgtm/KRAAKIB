"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/storefront/mascot";
import { Link } from "@/i18n/navigation";

/**
 * Last line of defence on the storefront. Visitors never see an exception,
 * a stack trace or a database string — just an apology and a way out, while
 * the digest goes to the server log and to the admin's error inbox.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errorPage");

  useEffect(() => {
    // The digest matches the row reportError() wrote to error_reports.
    console.error(
      `[error boundary${error.digest ? ` ${error.digest}` : ""}]`,
      error.message
    );
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Mascot src="" size={140} floating />
      <h1 className="text-ink mt-6 text-2xl">{t("title")}</h1>
      <p className="text-muted mt-3 max-w-md text-sm leading-relaxed">{t("body")}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>{t("retry")}</Button>
        <Button asChild variant="ghost">
          <Link href="/">{t("home")}</Link>
        </Button>
      </div>
    </div>
  );
}
