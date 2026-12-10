import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals, the admin area (non-localized)
  // and any request for a static asset.
  matcher: ["/((?!api|_next|_vercel|admin|.*\\..*).*)"],
};
