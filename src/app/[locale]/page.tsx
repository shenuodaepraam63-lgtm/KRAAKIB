import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowUpRight,
  BadgeCheck,
  Instagram,
  MessageCircle,
  Quote,
  Sparkles,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal, RevealMedia } from "@/components/storefront/reveal";
import { HomeHero } from "@/components/storefront/home-hero";
import { ChristmasScene } from "@/components/storefront/christmas-scene";
import { AutoCarousel } from "@/components/storefront/auto-carousel";
import { ProductCard } from "@/components/storefront/product-card";
import { CategoryCard } from "@/components/storefront/category-card";
import { MESSAGES } from "@/lib/messages";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { TestimonialsCarousel } from "@/components/storefront/testimonials-carousel";
import { ReviewForm } from "@/components/storefront/review-form";
import {
  catalogUnavailable,
  getBanners,
  getCategories,
  getCategoryCounts,
  getProducts,
  getTestimonials,
} from "@/server/services/catalog";
import { getSettings, settingValue } from "@/server/services/settings";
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
  const th = await getTranslations("home");
  const isAr = locale === "ar";
  const s = await getSettings();
  const winterTheme = settingValue(s, "winter_theme", locale) === "true";
  const T = (key: string, fallback = "") => txt(s, key, locale, fallback);

  const [
    categories,
    featured,
    newArrivals,
    bestSellers,
    testimonials,
    banners,
    categoryCounts,
  ] = await Promise.all([
    getCategories(),
    getProducts({ onlyFeatured: true, limit: 8 }),
    getProducts({ onlyNew: true, limit: 4 }),
    getProducts({ onlyBestSeller: true, limit: 4 }),
    getTestimonials(),
    getBanners(),
    getCategoryCounts(),
  ]);

  const heroBanners = placement(banners, "hero");
  const collectionBanners = placement(banners, "collection");
  const instagram = T("instagram_url");
  const gridItems = featured.items.slice(0, 7);
  const dealItems = featured.items
    .filter((product) => (product.compare_at_price ?? 0) > product.price)
    .slice(0, 4);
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
      {/* ───────── HERO SLIDER (managed through active hero banners) ───────── */}
      <HomeHero
        banners={[...heroBanners, ...collectionBanners]}
        campaignStartIndex={heroBanners.length}
        locale={locale}
        kicker={T("hero_kicker")}
        campaignKicker={isAr ? "اختاري مناسبتك" : "Shop the moment"}
        title={T("hero_title")}
        accent={T("hero_title_accent")}
        description={T("hero_desc")}
        cta={T("hero_cta")}
        ctaLink={T("hero_cta_link", "/shop")}
        secondaryCta={T("hero_secondary_cta")}
        secondaryLink={T("hero_secondary_link", "/about")}
        winterTheme={winterTheme}
      />
      {winterTheme && <ChristmasScene locale={locale} />}

      {/* ───────── FEATURE PILLS ───────── */}
      <div className="border-line border-y">
        <div className="shell flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-4">
          {[
            { icon: Truck, key: "pillShipping" },
            { icon: BadgeCheck, key: "pillCod" },
            { icon: Sparkles, key: "pillHandmade" },
            { icon: MessageCircle, key: "pillWhatsapp" },
          ].map(({ icon: Icon, key }) => (
            <span
              key={key}
              className="text-ink-soft flex items-center gap-2 text-[12px] font-medium"
            >
              <Icon className="size-4 shrink-0 text-teal-600" strokeWidth={1.8} />
              {th(key)}
            </span>
          ))}
        </div>
      </div>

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
          <AutoCarousel locale={locale} label={isAr ? "الأقسام" : "Categories"}>
            {categories.map((category, i) => (
              <Reveal key={category.id} delay={i * 0.06}>
                <CategoryCard
                  category={category}
                  locale={locale}
                  shopCta={T("category_shop_cta")}
                  count={categoryCounts[category.slug] ?? 0}
                />
              </Reveal>
            ))}
          </AutoCarousel>
        </section>
      )}

      {/* ───────── MOMENT & OCCASION COLLECTIONS ───────── */}
      {collectionBanners.length > 0 && (
        <section className="shell py-12 md:py-16">
          <Reveal>
            <div className="border-line mb-7 flex flex-wrap items-end justify-between gap-3 border-b pb-4">
              <div>
                <p className="eyebrow mb-2">{T("brand_name")}</p>
                <h2 className="display-md text-ink">{tc("collections")}</h2>
              </div>
              <Link
                href="/shop"
                className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
              >
                {T("products_cta")}
              </Link>
            </div>
          </Reveal>
          <AutoCarousel
            locale={locale}
            label={isAr ? "كولكشنات المناسبات" : "Occasion collections"}
            itemClassName="w-[86%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)]"
          >
            {collectionBanners.map((banner, i) => (
              <Reveal key={banner.id} delay={i * 0.06}>
                <Link
                  href={banner.link_url || "/shop"}
                  className="group relative block min-h-[300px] overflow-hidden rounded-2xl bg-teal-950 md:min-h-[360px]"
                >
                  {banner.image_url && (
                    <Image
                      src={banner.image_url}
                      alt={bannerTitle(banner, locale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.035]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/85 via-teal-950/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-7">
                    <p className="mb-2 text-[10px] font-semibold tracking-[0.22em] text-white/75 uppercase">
                      {String(i + 1).padStart(2, "0")} — {T("brand_name")}
                    </p>
                    <h3 className="display-md text-white">
                      {bannerTitle(banner, locale)}
                    </h3>
                    {bannerSubtitle(banner, locale) && (
                      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-white/85">
                        {bannerSubtitle(banner, locale)}
                      </p>
                    )}
                    <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase">
                      {bannerButton(banner, locale) || T("products_cta")}
                      <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </AutoCarousel>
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
            <AutoCarousel locale={locale} label={isAr ? "وصل حديثاً" : "New arrivals"}>
              {newArrivals.items.map((product, i) => (
                <Reveal key={product.id} delay={i * 0.05}>
                  <ProductCard product={product} locale={locale} />
                </Reveal>
              ))}
            </AutoCarousel>

            {dealItems.length > 0 && (
              <section className="mt-12" aria-labelledby="home-deals-title">
                <Reveal>
                  <div className="border-line mb-7 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
                    <div>
                      <p className="eyebrow mb-2">
                        % — {isAr ? "لفترة محدودة" : "Limited offers"}
                      </p>
                      <h2 id="home-deals-title" className="display-md text-ink uppercase">
                        {T("discounts_title", isAr ? "خصومات مختارة" : "Special offers")}
                      </h2>
                    </div>
                    <Link
                      href="/shop?sort=featured"
                      className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
                    >
                      {tc("viewAll")}
                    </Link>
                  </div>
                </Reveal>
                <AutoCarousel
                  locale={locale}
                  label={isAr ? "خصومات مختارة" : "Special offers"}
                >
                  {dealItems.map((product, i) => (
                    <Reveal key={product.id} delay={i * 0.05}>
                      <ProductCard product={product} locale={locale} />
                    </Reveal>
                  ))}
                </AutoCarousel>
              </section>
            )}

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
            <AutoCarousel locale={locale} label={isAr ? "الأكثر مبيعاً" : "Best sellers"}>
              {bestSellers.items.map((product, i) => (
                <Reveal key={product.id} delay={i * 0.05}>
                  <ProductCard product={product} locale={locale} />
                </Reveal>
              ))}
            </AutoCarousel>
          </section>
        </>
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

            <AutoCarousel
              locale={locale}
              label={isAr ? "منتجات المتجر" : "Store products"}
            >
              {gridItems.map((product, i) => (
                <Reveal key={product.id} delay={(i % 4) * 0.05}>
                  <ProductCard product={product} locale={locale} priority={i < 3} />
                </Reveal>
              ))}
            </AutoCarousel>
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

      {/* ───────── BRAND STORY ───────── */}
      <section className="border-line bg-gold-tint border-y">
        <div className="shell grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
          <Reveal>
            <div className="bg-gold-soft relative aspect-[4/5] w-full overflow-hidden">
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
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="text-cream/60 text-[13px]">{T("testimonials_subtitle")}</p>
                {testimonials.length > 0 && (
                  <span className="border-cream/30 text-cream/85 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap">
                    {testimonials.length} {isAr ? "رأي" : "reviews"}
                  </span>
                )}
              </div>
            </div>
          </Reveal>
          {testimonials.length > 0 && (
            <TestimonialsCarousel testimonials={testimonials} locale={locale} />
          )}
          <div className={testimonials.length > 0 ? "mt-10" : ""}>
            <ReviewForm locale={locale} />
          </div>
        </div>
      </section>

      {/* ───────── JOURNEY ───────── */}
      <section className="shell py-12 md:py-16">
        <Reveal>
          <div className="border-line mb-8 flex flex-wrap items-end justify-between gap-3 border-b pb-4">
            <div>
              <p className="eyebrow mb-2">{th("journeyEyebrow")}</p>
              <h2 className="display-md text-ink uppercase">{th("journeyTitle")}</h2>
              <p className="text-muted mt-1 text-[12.5px]">{th("journeySubtitle")}</p>
            </div>
          </div>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-3">
          {[1, 2, 3].map((n, i) => {
            const image = gridItems[i]?.product_images?.[0]?.url;
            return (
              <Reveal key={n} delay={i * 0.07}>
                <div className="border-line group h-full overflow-hidden rounded-2xl border bg-white">
                  <div
                    className={
                      image
                        ? "relative aspect-[4/3] overflow-hidden"
                        : "from-pink-soft to-cream-50 relative aspect-[4/3] bg-gradient-to-br"
                    }
                  >
                    {image && (
                      <Image
                        src={image}
                        alt={th(`journey${n}Title`)}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-bold tracking-[0.22em] text-teal-600">
                      0{n}
                    </span>
                    <h3 className="text-ink mt-1.5 text-[15px] font-semibold">
                      {th(`journey${n}Title`)}
                    </h3>
                    <p className="text-muted mt-2 text-[12.5px] leading-relaxed">
                      {th(`journey${n}Body`)}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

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
          <AutoCarousel
            locale={locale}
            label={isAr ? "صور إنستجرام" : "Instagram photos"}
            className="mt-6"
            itemClassName="w-[62%] shrink-0 snap-start sm:w-[calc(33.333%-0.7rem)]"
          >
            {instagramPhotos.map((photo) => (
              <a
                key={photo.id}
                href={photo.link_url || instagram || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-xl"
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
                <span className="text-cream absolute inset-0 flex items-center justify-center bg-teal-950/0 opacity-0 transition group-hover:bg-teal-950/60 group-hover:opacity-100">
                  <Instagram className="size-5" strokeWidth={1.5} />
                </span>
              </a>
            ))}
          </AutoCarousel>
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
