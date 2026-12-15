import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Arabic is the default for every first visit — no Accept-Language guessing.
  // The chosen locale still applies to the session via the locale prefix (and
  // the KRAAKIB_LOCALE cookie) when the visitor switches with the globe button.
  localeDetection: false,
  localePrefix: "always",
  localeCookie: { name: "KRAAKIB_LOCALE", maxAge: 60 * 60 * 24 * 365 },
});

export type AppLocale = (typeof routing.locales)[number];
