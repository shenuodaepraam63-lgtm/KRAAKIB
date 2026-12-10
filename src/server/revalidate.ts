import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Flushes every cached storefront path after a content change.
 * Keeps the admin edits visible immediately instead of waiting for the
 * ISR window to expire.
 */
export async function revalidateSite() {
  const paths = ["", "/shop", "/about", "/contact", "/policies", "/cart", "/favorites"];
  for (const locale of ["ar", "en"]) {
    revalidatePath(`/${locale}`, "layout");
    for (const path of paths) revalidatePath(`/${locale}${path}`);
  }
}
