/**
 * Recognises crawlers, preview fetchers and scripted clients.
 *
 * Kept independent of server-only modules for reuse across server code.
 * The pattern is deliberately broad on purpose: counting a bot as a person is
 * worse than missing an exotic client.
 */
const BOT_RE =
  /bot\b|crawler|spider|crawl|slurp|bingpreview|facebookexternalhit|headless|phantom|puppeteer|playwright|lighthouse|pagespeed|monitor|curl|wget|python-requests|go-http-client|axios|node-fetch|scrapy|semrush|ahrefs|mj12|dotbot|petalbot|yandex|baidu/i;

/** True when the user agent is almost certainly not a person. */
export function looksLikeBot(userAgent: string | null | undefined): boolean {
  // No UA at all is almost never a human: browsers always send one.
  if (!userAgent) return true;
  return BOT_RE.test(userAgent);
}
