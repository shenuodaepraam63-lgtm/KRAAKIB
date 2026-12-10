/**
 * The one image every link preview uses.
 *
 * 1200×630 is the 1.91:1 card that WhatsApp, Facebook, X and Telegram all crop
 * to. Keeping it at a fixed path means a re-share of any page — home, product,
 * shop — shows the same recognisable cover instead of a random product photo.
 */
export const OG_IMAGE = "/images/og-cover.jpg";

/** Same card, English copy — so an /en link does not preview in Arabic. */
export function ogImageFor(locale: string) {
  return locale === "en" ? "/images/og-cover-en.jpg" : OG_IMAGE;
}
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
