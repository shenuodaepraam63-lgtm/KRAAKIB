import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Instagram, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/storefront/reveal";
import { ChristmasScene } from "@/components/storefront/christmas-scene";
import { ProductCard } from "@/components/storefront/product-card";
import { CategoryCard } from "@/components/storefront/category-card";
import { SectionHeading } from "@/components/storefront/section-heading";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { MESSAGES } from "@/lib/messages";
import { StoreHero } from "@/components/storefront/home/store-hero";
import { TrustStrip } from "@/components/storefront/home/trust-strip";
import {
  OccasionGrid,
  type OccasionItem,
} from "@/components/storefront/home/occasion-grid";
import { ReviewsWall } from "@/components/storefront/home/reviews-wall";
import { JourneyBand, type JourneyStep } from "@/components/storefront/home/journey-band";
import {
  catalogUnavailable,
  getBanners,
  getCategories,
  getCategoryCounts,
  getProducts,
  getTestimonials,
} from "@/server/services/catalog";
import { getSettings, settingValue } from "@/server/services/settings";
import { bannerSubtitle, bannerTitle, img, num, placement, txt } from "@/lib/content";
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

  const [categories, featured, newArrivals, testimonials, banners, categoryCounts] =
    await Promise.all([
      getCategories(),
      getProducts({ onlyFeatured: true, limit: 8 }),
      getProducts({ onlyNew: true, limit: 4 }),
      getTestimonials(),
      getBanners(),
      getCategoryCounts(),
    ]);

  const heroBanners = placement(banners, "hero");
  const collectionBanners = placement(banners, "collection");
  const instagramPhotos = placement(banners, "instagram").slice(
    0,
    Math.max(3, Math.min(6, num(s, "instagram_count", 6)))
  );

  const heroImage = heroBanners[0]?.image_url || img(s, "hero_image", "/images/hero.jpg");
  const heroSecondary =
    heroBanners[1]?.image_url || img(s, "story_image", "/images/editorial-2.jpg");

  const showcase = featured.items.length > 0 ? featured.items : newArrivals.items;

  const pills = [1, 2, 3, 4, 5]
    .map((n) => th(`pill${n}`))
    .filter((label) => Boolean(label) && !label.startsWith("home."));

  const tones = [
    "bg-pink-soft",
    "bg-turquoise-soft",
    "bg-lavender-soft",
    "bg-gold-tint",
    "bg-cream",
  ];
  const fromBanners: OccasionItem[] = collectionBanners.map((banner, i) => ({
    title: bannerTitle(banner, locale),
    body: bannerSubtitle(banner, locale),
    href: banner.link_url || "/shop",
    tone: tones[i % tones.length],
  }));
  const defaults: OccasionItem[] = [1, 2, 3, 4, 5].map((n) => ({
    title: th(`occ${n}Title`),
    body: th(`occ${n}Body`),
    href: "/shop",
    tone: tones[n - 1],
  }));
  const seenTitles = new Set<string>();
  const occasions: OccasionItem[] = [...fromBanners, ...defaults]
    .filter((item) => {
      if (!item.title || seenTitles.has(item.title)) return false;
      seenTitles.add(item.title);
      return true;
    })
    .slice(0, 5);

  const journeySteps: JourneyStep[] = [1, 2, 3].map((n, i) => ({
    title: th(`jr${n}Title`),
    body: th(`jr${n}Body`),
    image: showcase[i]?.product_images?.[0]?.url ?? "",
  }));

  // Reels / video strip — use Instagram banners or product images
  const reelItems =
    instagramPhotos.length > 0
      ? instagramPhotos.slice(0, 6)
      : showcase.slice(0, 6).map((p, i) => ({
          id: p.id,
          image_url: p.product_images?.[0]?.url ?? "",
          link_url: `/product/${p.slug}`,
          title_ar: p.name_ar,
          title_en: p.name_en,
        }));

  return (
    <>
      {/* 1. Hero */}
      <StoreHero
        locale={locale}
        kicker={th("heroKicker")}
        title={T("hero_title", th("heroTitle"))}
        accent={T("hero_title_accent", th("heroTitleAccent"))}
        subtitle={T("hero_desc", th("heroSubtitle"))}
        primaryCta={T("hero_cta", th("shopNow"))}
        primaryHref={T("hero_cta_link", "/shop")}
        secondaryCta={T("hero_secondary_cta", th("occTitle"))}
        secondaryHref={T("hero_secondary_link", "#occasions")}
        image={heroImage}
        secondaryImage={heroSecondary}
        ratingLabel={
          isAr || testimonials.length !== 1 ? th("heroVerified") : th("heroVerifiedOne")
        }
        ratingValue={String(testimonials.length)}
      />

      {/* 2. Trust ticker */}
      <TrustStrip items={pills} />

      {winterTheme && <ChristmasScene locale={locale} />}

      {/* 3. Categories */}
      <section id="categories" className="section">
        <div className="shell">
          <SectionHeading
            eyebrow={th("catsEyebrow")}
            title={T("cat_title", th("catsTitle"))}
            subtitle={T("cat_subtitle", th("catsSubtitle"))}
          />
          {categories.length > 0 ? (
            <div
              className={cn(
                "grid gap-5 sm:grid-cols-2",
                categories.length <= 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
              )}
            >
              {categories.slice(0, 8).map((category, i) => (
                <Reveal key={category.id} delay={i * 0.05}>
                  <CategoryCard
                    category={category}
                    locale={locale}
                    shopCta={T("category_shop_cta", isAr ? "تسوقي" : "Shop")}
                    count={categoryCounts[category.slug] ?? 0}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title={isAr ? "الأقسام مش متاحة دلوقتي" : "Categories are unavailable"}
              body={
                isAr
                  ? "بنحدّث المتجر، جرّبي تحديث الصفحة بعد شوية."
                  : "We're updating the shop — please refresh in a moment."
              }
            />
          )}
        </div>
      </section>

      {/* 4. Featured products */}
      <section id="products" className="section bg-cream-50">
        <div className="shell">
          <SectionHeading
            eyebrow={th("featuredEyebrow")}
            title={T("products_title", th("featuredHeading"))}
            subtitle={T("products_subtitle", th("featuredLine"))}
            action={
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-teal-700/25 px-5 py-2.5 text-[12px] font-bold text-teal-700 transition hover:bg-teal-700 hover:text-white"
              >
                {th("shopNow")}
                <ArrowLeft className="size-3.5 rtl:-scale-x-100" />
              </Link>
            }
          />
          {showcase.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {showcase.slice(0, 8).map((product, i) => (
                <Reveal key={product.id} delay={i * 0.04}>
                  <ProductCard product={product} locale={locale} priority={i < 2} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title={
                catalogUnavailable()
                  ? isAr
                    ? "المتجر مش متاح دلوقتي"
                    : "The shop is offline right now"
                  : isAr
                    ? "مفيش قطع معروضة"
                    : "No pieces yet"
              }
              body={isAr ? "نضيف جديد قريب." : "New pieces are coming soon."}
            />
          )}
        </div>
      </section>

      {/* 5. Videos / reels strip (Fares-style) */}
      {reelItems.length > 0 ? (
        <section id="videos" className="section">
          <div className="shell">
            <SectionHeading
              eyebrow={isAr ? "فيديوهات" : "Videos"}
              title={isAr ? "شوف الهدايا بالفيديو" : "See the gifts on video"}
              subtitle={
                isAr
                  ? "لقطات قصيرة من هدايانا وتغليفنا"
                  : "Short clips from our gifts and packaging"
              }
            />
            <div className="mt-2 flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {reelItems.map((item: any, i: number) => {
                const src = item.image_url || "";
                const href = item.link_url || T("instagram_url", "#");
                const label =
                  locale === "ar"
                    ? item.title_ar || bannerTitle(item, locale) || ""
                    : item.title_en || bannerTitle(item, locale) || "";
                return (
                  <a
                    key={item.id || i}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group relative block w-[42vw] max-w-[200px] shrink-0 overflow-hidden rounded-[1.35rem] bg-cream-50 shadow-[0_20px_40px_-28px_rgba(31,10,18,0.45)] ring-1 ring-[var(--color-line)] sm:w-44"
                  >
                    <div className="relative aspect-[9/14] w-full">
                      {src ? (
                        <Image
                          src={src}
                          alt={label}
                          fill
                          sizes="200px"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="grid size-11 place-items-center rounded-full bg-white/90 text-teal-900 shadow-md backdrop-blur transition group-hover:scale-110">
                          <Play className="size-4 fill-current" strokeWidth={0} />
                        </span>
                      </span>
                      {label ? (
                        <span className="absolute inset-x-2 bottom-2 line-clamp-2 text-center text-[11px] font-semibold text-white drop-shadow">
                          {label}
                        </span>
                      ) : null}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Occasions */}
      <section id="occasions" className="section bg-cream-50">
        <div className="shell">
          <SectionHeading
            eyebrow={th("occEyebrow")}
            title={th("occTitle")}
            subtitle={th("occSubtitle")}
          />
          <OccasionGrid items={occasions} />
        </div>
      </section>

      {/* 7. Reviews */}
      <ReviewsWall
        testimonials={testimonials}
        locale={locale}
        eyebrow={th("revEyebrow")}
        title={th("revTitle")}
        subtitle={th("revSubtitle")}
        countLabel={(() => {
          const total = num(s, "reviews_base", 0) + testimonials.length;
          if (isAr) return total === 1 ? "رأي واحد" : `${total} رأي`;
          return `${total} ${total === 1 ? "review" : "reviews"}`;
        })()}
        sourceLabel={th("revSource")}
        authorFallback={th("revAuthor")}
      />

      {/* 8. Gift journey */}
      <JourneyBand
        eyebrow={th("jrEyebrow")}
        title={th("jrTitle")}
        subtitle={th("jrSubtitle")}
        steps={journeySteps}
      />

      {/* 9. Instagram */}
      {instagramPhotos.length > 0 ? (
        <section className="section">
          <div className="shell">
            <div className="bg-cream rounded-[2rem] px-4 py-10 md:px-10 md:py-14">
              <SectionHeading
                eyebrow={th("instaEyebrow")}
                title={th("instaTitle")}
                subtitle={
                  isAr
                    ? "صور من ورشتنا ومن طلباتكم — تابعونا تشوفوا الجديد أول بأول."
                    : "Photos from our workshop and your orders — follow along for first looks."
                }
                action={
                  <Link
                    href={T("instagram_url", "https://instagram.com")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink border-ink/15 inline-flex items-center gap-2 rounded-full border bg-white px-5 py-2.5 text-[12px] font-bold transition hover:border-teal-700 hover:text-teal-700"
                  >
                    <Instagram className="size-3.5" />
                    {isAr ? "تابعينا" : "Follow us"}
                  </Link>
                }
              />
              <div className="mt-8 grid grid-cols-3 gap-2.5 md:gap-3 lg:grid-cols-6">
                {instagramPhotos.map((photo) => (
                  <a
                    key={photo.id}
                    href={photo.link_url || T("instagram_url", "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-pink-soft relative block aspect-square overflow-hidden rounded-[1.15rem]"
                  >
                    {photo.image_url ? (
                      <Image
                        src={photo.image_url}
                        alt={bannerTitle(photo, locale)}
                        fill
                        sizes="(max-width: 768px) 32vw, 16vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : null}
                    <span className="text-cream absolute inset-0 flex items-center justify-center bg-teal-950/0 opacity-0 transition group-hover:bg-teal-950/55 group-hover:opacity-100">
                      <Instagram className="size-5" strokeWidth={1.6} />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 10. Newsletter */}
      <section className="section pt-0 md:pt-0">
        <div className="shell">
          <div className="border-line from-pink-soft via-cream to-cream-50 overflow-hidden rounded-[2rem] border bg-gradient-to-bl">
            <div className="grid items-stretch md:grid-cols-[1.05fr_1fr]">
              <div className="px-6 py-12 md:px-12 md:py-16">
                <p className="eyebrow mb-3">
                  {T("newsletter_eyebrow", isAr ? "النشرة البريدية" : "Newsletter")}
                </p>
                <h2 className="section-title max-w-lg">{T("newsletter_title")}</h2>
                <p className="text-ink-soft mt-3 max-w-md text-[13.5px] leading-relaxed">
                  {T("newsletter_body")}
                </p>
                <div className="mt-7 max-w-md">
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
                <p className="text-muted mt-6 text-[11.5px]">{tc("tagline")}</p>
              </div>
              {img(s, "newsletter_image", "") ? (
                <div className="relative min-h-56 md:min-h-full">
                  <SettingImage
                    src={img(s, "newsletter_image", "")}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 45vw"
                    className="object-cover"
                  />
                  <div className="from-cream-50/70 absolute inset-0 bg-gradient-to-l to-transparent md:from-transparent md:via-transparent" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
