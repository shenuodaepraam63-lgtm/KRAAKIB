"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/storefront/mascot";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("checkout");
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Mascot size={140} floating />
      <h1 className="mt-6 text-2xl text-teal-900">{t("error")}</h1>
      <Button onClick={reset} className="mt-5">
        Retry
      </Button>
    </div>
  );
}
