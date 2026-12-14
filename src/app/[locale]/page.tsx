import type { CSSProperties } from "react";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight, ArrowRight, Instagram, Plus, Quote } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal, RevealLine, RevealMedia } from "@/components/storefront/reveal";
import { ProductCard, AllProductsCard } from "@/components/storefront/product-card";
import { CategoryCard } from "@/components/storefront/category-card";
import { MESSAGES } from "@/lib/messages";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { TestimonialsCarousel } from "@/components/storefront/testimonials-carousel";
import {
  catalogUnavailable,
  getBanners,
  getCategories,
  getProducts,
  getTestimonials,
} from "@/server/services/catalog";
import { getSettings } from "@/server/services/settings";
import {
  bannerButton,
  bannerSubtitle,
  bannerTitle,
  img,
  num,
  placement,
  txt,
} from "@/lib/content";
import { EmptyState } from "@/components/storefront/empty-state";
import { SettingImage } from "@/components/storefront/setting-image";

export const revalidate = 120;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tc = await getTranslations("common");
  const isAr = locale === "ar";
  const s = await getSettings();
  const T = (key: string, fallback = "") => txt(s, key, locale, fallback);

  const [categories, featured, newArrivals, bestSellers, testimonials, banners] =
    await Promise.all([
      getCategories(),
      getProducts({ onlyFeatured: true, limit: 8 }),
      getProducts({ onlyNew: true, limit: 4 }),
      getProducts({ onlyBestSeller: true, limit: 4 }),
      getTestimonials(),
      getBanners(),
    ]);

  const hero = placement(banners, "hero")[0];
  const editorial = placement(banners, "editorial");
  const collectionBanners = placement(banners, "collection");
  const instagram = T("instagram_url");
  const lookPieces = featured.items.slice(0, 4);
  const gridItems = featured.items.slice(0, 7);
  const showcaseCount = Math.max(3, Math.min(6, num(s, "instagram_count", 6)));
  // The feed strip is content, not code: the owner picks the photos in the
  // dashboard (banners → Instagram grid) and the count cap lives in settings.
  const instagramPhotos = placement(banners, "instagram").slice(0, showcaseCount);

  const why = [1, 2, 3, 4].map((i) => ({
    title: T(`why${i}_title`),
    body: T(`why${i}_body`),
  }));

  return (
    <>
      {/* ───────── HERO (banner: placement = hero) ───────── */}
      <section className="relative">
        <div className="relative h-[68vh] min-h-[480px] w-full overflow-hidden md:h-[82vh]">
          <div
            className="reveal-media absolute inset-0"
            style={{ "--d": "0.05s" } as CSSProperties}
          >
            {hero?.image_url && (
              <Image
                src={hero.image_url}
                alt={bannerTitle(hero, locale)}
                fill
                priority
                sizes="100vw"
                className="animate-slow-zoom object-cover object-[70%_center] rtl:object-[30%_center]"
              />
            )}
          </div>

          {/* Legibility scrim: strong at the text edge, clear over the product.
              Two layers so the photo stays vivid instead of being washed out. */}
          <div className="from-paper/95 via-paper/60 md:from-paper/90 md:via-paper/35 absolute inset-0 bg-gradient-to-t to-transparent md:bg-gradient-to-r md:to-transparent md:rtl:bg-gradient-to-l" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_100%,rgba(0,38,44,0.28)_0%,transparent_55%)] rtl:bg-[radial-gradient(120%_100%_at_100%_100%,rgba(0,38,44,0.28)_0%,transparent_55%)]" />
        </div>

        <div className="shell absolute inset-0 flex items-end pb-14 md:items-center md:pb-0">
          <div className="max-w-xl">
            <p
              className="eyebrow reveal-now mb-4 md:mb-5"
              style={{ "--d": "0.35s" } as CSSProperties}
            >
              {T("hero_kicker")}
            </p>

            <h1 className="display-xl text-ink">
              <RevealLine delay={0.44}>{T("hero_title")}</RevealLine>
              <RevealLine delay={0.6} className="text-teal-800 italic">
                {T("hero_title_accent")}
              </RevealLine>
            </h1>

            <p
              className="reveal-now text-ink-soft mt-5 max-w-md text-[13.5px] leading-relaxed md:mt-6 md:text-[14px]"
              style={{ "--d": "0.78s" } as CSSProperties}
            >
              {T("hero_desc")}
            </p>

            <div
              className="reveal-now mt-6 flex flex-wrap items-center gap-3 md:mt-7"
              style={{ "--d": "0.9s" } as CSSProperties}
            >
              <Button asChild size="lg">
                <Link href={T("hero_cta_link", "/shop")}>{T("hero_cta")}</Link>
              </Button>
              <Button asChild variant="link" size="lg">
                <Link href={T("hero_secondary_link", "/about")}>
                  {T("hero_secondary_cta")}
                  <ArrowRight className="size-3.5 rtl:-scale-x-100" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div
          className="text-ink/50 absolute inset-x-0 bottom-5 hidden justify-center md:flex"
          style={{ "--d": "1.4s" } as CSSProperties}
        >
          <span className="scroll-cue" />
        </div>
      </section>

      {/* ───────── CATEGORIES ───────── */}
      {categories.length > 0 && (
        <section className="shell py-12 md:py-16">
          <Reveal>
            <div className="border-line mb-7 flex flex-wrap items-end justify-between gap-3 border-b pb-4">
              <div>
                <p className="eyebrow mb-2">{tc("categories")}</p>
                <h2 className="display-md text-ink uppercase">{T("cat_title")}</h2>
              </div>
              <p className="text-muted max-w-sm text-[12.5px] leading-relaxed">
                {T("cat_subtitle")}
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {categories.map((category, i) => (
              <Reveal key={category.id} delay={i * 0.06}>
                <CategoryCard
                  category={category}
                  locale={locale}
                  shopCta={T("category_shop_cta")}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────── PRODUCT GRID ───────── */}
      {gridItems.length > 0 && (
        <>
          <section className="shell pb-12 md:pb-16">
            <Reveal>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow mb-2">{T("brand_name")}</p>
                  <h2 className="display-md text-ink max-w-xl uppercase">
                    {T("products_title")}
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
                >
                  {T("products_cta")}
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
              <Reveal>
                <AllProductsCard
                  locale={locale}
                  label={`— ${T("products_cta")}`}
                  title={T("products_title")}
                  cta={T("products_cta")}
                />
              </Reveal>
              {gridItems.map((product, i) => (
                <Reveal key={product.id} delay={(i % 4) * 0.05}>
                  <ProductCard product={product} locale={locale} priority={i < 3} />
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Button asChild variant="outline" size="lg">
                <Link href="/shop">
                  {T("products_cta")}
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                </Link>
              </Button>
            </div>
          </section>
        </>
      )}

      {/* No pieces to show: say so plainly instead of leaving a hole where the
          grid used to be. Distinguished from "empty" because an unreachable
          database is not the same thing as "nothing in stock". */}
      {gridItems.length === 0 && (
        <section className="shell pb-12 md:pb-16">
          <EmptyState
            title={
              catalogUnavailable()
                ? isAr
                  ? "مش قادرين نحمّل المنتجات دلوقتي"
                  : "We can't load the pieces right now"
                : isAr
                  ? "مفيش قطع معروضة دلوقتي"
                  : "Nothing on show right now"
            }
            body={
              catalogUnavailable()
                ? isAr
                  ? "في مشكلة مؤقتة عندنا — جرّبي تحدّثي الصفحة بعد شوية."
                  : "A temporary problem on our side — refresh in a bit."
                : isAr
                  ? "بننزّل جديد على طول — بصّي على المتجر تاني قريب."
                  : "We add new pieces often — check the shop again soon."
            }
            action={
              <Button asChild variant="outline">
                <Link href="/shop">{tc("shopNow")}</Link>
              </Button>
            }
          />
        </section>
      )}

      {/* ───────── SHOP THE LOOK ───────── */}
      {lookPieces.length > 0 && (
        <section className="bg-[#f3efe6] py-12 md:py-16">
          <div className="shell">
            <Reveal>
              <div className="mb-8 max-w-lg">
                <p className="eyebrow mb-2">
                  {T("home_styling_eyebrow", isAr ? "تنسيق" : "Styling")}
                </p>
                <h2 className="display-md text-ink uppercase">{T("look_title")}</h2>
                <p className="text-muted mt-3 text-[13px] leading-relaxed">
                  {T("look_subtitle")}
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[21/9]">
                <SettingImage
                  src={img(s, "look_image", "")}
                  alt={T("look_title")}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="from-ink/50 absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t to-transparent p-5 md:p-7">
                  <p className="text-paper text-[10px] font-semibold tracking-[0.24em] uppercase">
                    {String(lookPieces.length).padStart(2, "0")} {T("look_pieces_label")}
                  </p>
                  <Link
                    href="/shop"
                    className="text-paper hidden items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase md:flex"
                  >
                    {tc("shopNow")} <ArrowRight className="size-3.5 rtl:-scale-x-100" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {lookPieces.map((product, i) => (
                <Reveal key={product.id} delay={i * 0.05}>
                  <Link
                    href={`/product/${product.slug}`}
                    className="group bg-paper flex items-center gap-3 p-2.5 transition hover:bg-white"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden bg-[#f1ede4] md:size-20">
                      <Image
                        src={product.product_images?.[0]?.url ?? ""}
                        alt={isAr ? product.name_ar : product.name_en}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-ink truncate text-[12.5px] font-medium">
                        {isAr ? product.name_ar : product.name_en}
                      </p>
                      <p className="text-muted mt-0.5 text-[11.5px]">
                        {product.compare_at_price && (
                          <span className="me-1.5 line-through">
                            {product.compare_at_price}
                          </span>
                        )}
                        {product.price} {tc("currency")}
                      </p>
                    </div>
                    <span className="border-line-strong group-hover:border-ink group-hover:bg-ink group-hover:text-paper text-ink flex size-6 shrink-0 items-center justify-center border transition">
                      <Plus className="size-3" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────── EDITORIAL GALLERY (banners: placement = editorial) ───────── */}
      {editorial.length > 0 && (
        <section className="shell py-12 md:py-16">
          <Reveal>
            <h2 className="display-md text-ink mx-auto max-w-2xl text-center">
              {T("editorial_title")}
            </h2>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {editorial.map((banner, i) => (
              <Reveal
                key={banner.id}
                delay={i * 0.07}
                className={i === 2 ? "col-span-2 md:col-span-1" : ""}
              >
                <Link href={banner.link_url || "/shop"} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    {banner.image_url && (
                      <Image
                        src={banner.image_url}
                        alt={bannerTitle(banner, locale)}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                    <p className="text-paper absolute inset-x-4 bottom-4 text-[10px] font-semibold tracking-[0.22em] uppercase">
                      {bannerTitle(banner, locale)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────── COLLECTION BANNERS (placement = collection) ───────── */}
      {collectionBanners.length > 0 && (
        <section className="space-y-3">
          {collectionBanners.map((banner, i) => (
            <Reveal key={banner.id}>
              <div className="relative h-[62vh] min-h-[420px] w-full overflow-hidden">
                {banner.image_url && (
                  <Image
                    src={banner.image_url}
                    alt={bannerTitle(banner, locale)}
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                )}
                {/* Readable over the text, vivid over the product. The old
                    0.94 overlay erased the photograph; this keeps it. */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      i % 2 === 0
                        ? "linear-gradient(to right, rgba(250,248,244,0.92) 0%, rgba(250,248,244,0.55) 38%, rgba(250,248,244,0.08) 62%, rgba(250,248,244,0) 78%)"
                        : "linear-gradient(to left, rgba(250,248,244,0.92) 0%, rgba(250,248,244,0.55) 38%, rgba(250,248,244,0.08) 62%, rgba(250,248,244,0) 78%)",
                  }}
                />
                <div
                  className={`shell absolute inset-0 flex items-center ${
                    i % 2 === 0 ? "justify-start" : "justify-end"
                  }`}
                >
                  <div className={`max-w-md ${i % 2 === 1 ? "text-end" : ""}`}>
                    <p className="eyebrow mb-3">
                      {String(i + 1).padStart(2, "0")} — {T("brand_name")}
                    </p>
                    <h2 className="display-md text-ink uppercase">
                      {bannerTitle(banner, locale)}
                    </h2>
                    <p className="text-ink-soft mt-3 text-[13px] leading-relaxed">
                      {bannerSubtitle(banner, locale)}
                    </p>
                    <Button asChild className="mt-6">
                      <Link href={banner.link_url || "/shop"}>
                        {bannerButton(banner, locale) || T("products_cta")}
                        <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                      </Link>
                    </Button>
                  </div>
                </div>
                <span className="text-ink/40 absolute end-5 top-5 text-[10px] font-semibold tracking-[0.3em] uppercase">
                  0{i + 1}
                </span>
              </div>
            </Reveal>
          ))}
        </section>
      )}

      {/* ───────── NEW + BEST ───────── */}
      {(newArrivals.items.length > 0 || bestSellers.items.length > 0) && (
        <>
          <section className="shell py-12 md:py-16">
            <Reveal>
              <div className="border-line mb-7 flex flex-wrap items-end justify-between gap-3 border-b pb-4">
                <div>
                  <p className="eyebrow mb-2">✧</p>
                  <h2 className="display-md text-ink uppercase">{T("new_title")}</h2>
                  <p className="text-muted mt-1 text-[12.5px]">{T("new_subtitle")}</p>
                </div>
                <Link
                  href="/shop?sort=newest"
                  className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
                >
                  {tc("viewAll")}
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">
              {newArrivals.items.map((product, i) => (
                <Reveal key={product.id} delay={i * 0.05}>
                  <ProductCard product={product} locale={locale} />
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="border-line mt-12 mb-8 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
                <div>
                  <p className="eyebrow mb-2">★</p>
                  <h2 className="display-md text-ink uppercase">{T("best_title")}</h2>
                  <p className="text-muted mt-1 text-[12.5px]">{T("best_subtitle")}</p>
                </div>
                <Link
                  href="/shop"
                  className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
                >
                  {tc("viewAll")}
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">
              {bestSellers.items.map((product, i) => (
                <Reveal key={product.id} delay={i * 0.05}>
                  <ProductCard product={product} locale={locale} />
                </Reveal>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ───────── BRAND STORY ───────── */}
      <section className="border-line border-y bg-[#f3efe6]">
        <div className="shell grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
          <Reveal>
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#e7e0d2]">
              <SettingImage
                src={img(s, "story_image", "")}
                alt={T("story_title")}
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mb-3">{T("story_title")}</p>
            <h2 className="display-md text-ink">{T("story_title")}</h2>
            <p className="text-ink-soft mt-4 text-[13.5px] leading-loose">
              {T("story_body")}
            </p>
            <blockquote className="border-teddy text-ink mt-6 border-s-2 ps-4 text-[14px] italic">
              <Quote className="text-teddy mb-1 size-4" />
              {T("story_quote")}
              <footer className="text-muted mt-2 text-[10px] font-semibold tracking-[0.2em] uppercase not-italic">
                {T("story_author")}
              </footer>
            </blockquote>
            <Button asChild variant="outline" className="mt-7">
              <Link href="/about">{tc("learnMore")}</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ───────── WHY ───────── */}
      <section className="shell py-12 md:py-14">
        <Reveal>
          <h2 className="eyebrow mb-6">{T("why_title")}</h2>
        </Reveal>
        <div className="border-line grid gap-8 border-t pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06}>
              <div>
                <span className="text-teddy text-[10px] font-semibold tracking-[0.24em] uppercase">
                  0{i + 1}
                </span>
                <h3 className="text-ink mt-2 text-[15px] font-medium">{item.title}</h3>
                <p className="text-muted mt-1.5 text-[12.5px] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      {testimonials.length > 0 && (
        <section className="text-cream bg-teal-900 py-14 md:py-20">
          <div className="shell">
            <Reveal>
              <div className="mb-10 max-w-lg">
                <p className="eyebrow !text-turquoise mb-2">
                  {T("home_reviews_eyebrow", isAr ? "آراء" : "Reviews")}
                </p>
                <h2 className="display-md text-cream uppercase">
                  {T("testimonials_title")}
                </h2>
                <p className="text-cream/60 mt-3 text-[13px]">
                  {T("testimonials_subtitle")}
                </p>
              </div>
            </Reveal>
            <TestimonialsCarousel testimonials={testimonials} locale={locale} />
          </div>
        </section>
      )}

      {/* ───────── INSTAGRAM ───────── */}
      <section className="shell py-12 md:py-14">
        <Reveal>
          <div className="border-line flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <div>
              <p className="eyebrow mb-2">{T("contact_instagram_handle")}</p>
              <h2 className="display-md text-ink uppercase">{T("instagram_title")}</h2>
              <p className="text-muted mt-2 max-w-sm text-[13px]">
                {T("instagram_body")}
              </p>
            </div>
            {instagram && (
              <Button asChild variant="outline">
                <a href={instagram} target="_blank" rel="noopener noreferrer">
                  <Instagram className="size-3.5" />
                  {T("instagram_cta", isAr ? "تابعينا" : "Follow us")}
                </a>
              </Button>
            )}
          </div>
        </Reveal>
        {instagramPhotos.length > 0 && (
          <div className="mt-6 grid grid-cols-3 gap-2 md:grid-cols-6">
            {instagramPhotos.map((photo) => (
              <a
                key={photo.id}
                href={photo.link_url || instagram || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden"
              >
                {photo.image_url && (
                  <Image
                    src={photo.image_url}
                    alt={bannerTitle(photo, locale)}
                    fill
                    sizes="(max-width: 768px) 33vw, 16vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                <span className="bg-ink/0 group-hover:bg-ink/30 text-paper absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                  <Instagram className="size-5" strokeWidth={1.5} />
                </span>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* ───────── NEWSLETTER ───────── */}
      <section className="border-line relative overflow-hidden border-y">
        <div className="relative h-full">
          <SettingImage
            src={img(s, "newsletter_image", "")}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[70%_center]"
          />
          <div className="bg-paper/88 absolute inset-0" />
          <div className="shell relative py-16 text-center md:py-24">
            <p className="eyebrow mb-3">
              {T("newsletter_eyebrow", isAr ? "النشرة البريدية" : "Newsletter")}
            </p>
            <h2 className="display-md text-ink mx-auto max-w-xl uppercase">
              {T("newsletter_title")}
            </h2>
            <p className="text-muted mx-auto mt-3 max-w-md text-[13px] leading-relaxed">
              {T("newsletter_body")}
            </p>
            <div className="mx-auto mt-7 max-w-md">
              <NewsletterForm
                placeholder={T(
                  "newsletter_placeholder",
                  isAr ? "بريدك الإلكتروني" : "Your email address"
                )}
                cta={T("newsletter_cta", isAr ? "اشتراك" : "Subscribe")}
                note={T("newsletter_note")}
                successLabel={isAr ? MESSAGES.SUBSCRIBED.ar : MESSAGES.SUBSCRIBED.en}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
