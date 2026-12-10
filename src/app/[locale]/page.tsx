import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  Star,
  Sparkles,
  HandHeart,
  Gift,
  Truck,
  Heart,
  Instagram,
  Quote,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/storefront/reveal";
import { SectionHeading } from "@/components/storefront/section-heading";
import { ProductCard } from "@/components/storefront/product-card";
import { CategoryCard } from "@/components/storefront/category-card";
import { Mascot } from "@/components/storefront/mascot";
import {
  getBanners,
  getCategories,
  getProducts,
  getTestimonials,
} from "@/server/services/catalog";
import { getSettings, settingValue } from "@/server/services/settings";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const isAr = locale === "ar";

  const [categories, featured, newArrivals, bestSellers, testimonials, banners, settings] =
    await Promise.all([
      getCategories(),
      getProducts({ onlyFeatured: true, limit: 4 }),
      getProducts({ onlyNew: true, limit: 4 }),
      getProducts({ onlyBestSeller: true, limit: 4 }),
      getTestimonials(),
      getBanners(),
      getSettings(),
    ]);

  const banner = banners[0];
  const instagram = settingValue(settings, "instagram_url", locale);

  const why = [
    { Icon: HandHeart, title: t("why1Title"), body: t("why1Body"), tone: "bg-pink/30" },
    { Icon: Sparkles, title: t("why2Title"), body: t("why2Body"), tone: "bg-lavender/25" },
    { Icon: Gift, title: t("why3Title"), body: t("why3Body"), tone: "bg-turquoise/25" },
    { Icon: Truck, title: t("why4Title"), body: t("why4Body"), tone: "bg-cream" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-cream-50">
        <div className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-turquoise/25 blur-3xl" />
        <div className="pointer-events-none absolute -start-20 bottom-0 size-64 rounded-full bg-pink/30 blur-3xl" />
        <div className="container-page relative grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-teddy/30 bg-white/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-teddy">
              <Sparkles className="size-3.5" />
              {t("heroBadge")}
            </span>
            <h1 className="text-4xl leading-[1.15] text-teal-900 sm:text-5xl lg:text-6xl">
              {t("heroTitle")}{" "}
              <span className="relative inline-block text-teal-800">
                <span className="relative z-10">{t("heroTitleAccent")}</span>
                <svg
                  viewBox="0 0 200 14"
                  className="absolute -bottom-1 start-0 w-full text-turquoise"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M2 9c40-6 80-8 120-5s55 2 76-2"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="default">
                <Link href="/shop">
                  {tc("shopNow")}
                  <ArrowRight className="size-4 rtl:-scale-x-100" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">{t("heroSecondary")}</Link>
              </Button>
            </div>
            <dl className="flex flex-wrap gap-x-8 gap-y-3 pt-2">
              {[
                { value: "120+", label: t("heroStat1") },
                { value: "27", label: t("heroStat2") },
                { value: "100%", label: t("heroStat3") },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-[family-name:var(--font-display)] text-2xl font-semibold text-teal-900">
                    {stat.value}
                  </dt>
                  <dd className="text-[11px] uppercase tracking-widest text-muted">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.5rem] border-4 border-white shadow-lift">
              <Image
                src={banner?.image_url || "/images/hero.jpg"}
                alt={isAr ? banner?.title_ar ?? "" : banner?.title_en ?? ""}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-teal-900/80 to-transparent p-5">
                <p className="font-[family-name:var(--font-arabic-display)] text-lg text-cream">
                  {isAr ? banner?.subtitle_ar : banner?.subtitle_en}
                </p>
              </div>
            </div>
            <Mascot
              size={130}
              floating
              className="absolute -bottom-6 -start-6 hidden sm:block"
            />
            <div className="absolute -top-4 end-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-teal-900 shadow-soft backdrop-blur">
              <Star className="size-3.5 fill-teddy text-teddy" />
              4.9 · 300+
            </div>
          </div>
        </div>

        {/* marquee strip */}
        <div className="border-y border-teddy/20 bg-teal-900 py-3 text-cream">
          <div className="flex w-max marquee-track gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.28em]">
            {Array.from({ length: 2 }).map((_, dup) => (
              <div key={dup} className="flex gap-10" aria-hidden={dup === 1}>
                {[
                  t("why1Title"),
                  t("why2Title"),
                  t("why3Title"),
                  t("why4Title"),
                  isAr ? "الدفع عند الاستلام" : "Cash on delivery",
                ].map((item, i) => (
                  <span key={`${dup}-${i}`} className="flex items-center gap-10">
                    {item}
                    <span className="text-turquoise">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-14 md:py-20">
        <Reveal>
          <SectionHeading
            eyebrow={tc("categories")}
            title={t("categoriesTitle")}
            subtitle={t("categoriesSubtitle")}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/shop">{tc("viewAll")}</Link>
              </Button>
            }
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category, i) => (
            <Reveal key={category.id} delay={i * 0.06}>
              <CategoryCard
                category={category}
                locale={locale}
                className="h-full min-h-44 sm:min-h-56"
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="bg-cream/40 py-14 md:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="✧ picks"
              title={t("featuredTitle")}
              subtitle={t("featuredSubtitle")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/shop?sort=featured">{tc("viewAll")}</Link>
                </Button>
              }
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {featured.items.map((product, i) => (
              <Reveal key={product.id} delay={i * 0.05}>
                <ProductCard product={product} locale={locale} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="container-page py-14 md:py-20">
        <div className="grid items-center gap-10 rounded-[2rem] border border-line bg-white p-6 shadow-card md:p-10 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <div className="relative">
              <div className="grid grid-cols-2 gap-3">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/p-pouch.jpg"
                    alt="hand embroidered pouch"
                    fill
                    sizes="30vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-6 relative aspect-[3/4] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/p-brooch.jpg"
                    alt="crochet brooch"
                    fill
                    sizes="30vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <Mascot size={112} className="absolute -bottom-6 end-0" floating />
            </div>
          </Reveal>
          <Reveal className="order-1 space-y-5 lg:order-2" delay={0.1}>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-teddy">
              {t("storyTitle")}
            </span>
            <h2 className="text-3xl text-teal-900 sm:text-4xl">{t("storyTitle")}</h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {t("storyBody")}
            </p>
            <blockquote className="rounded-2xl bg-cream p-4 text-sm italic text-teal-900">
              <Quote className="mb-1 size-4 text-teddy" />
              {t("storyQuote")}
              <footer className="mt-2 text-[11px] font-semibold not-italic uppercase tracking-widest text-teddy">
                {t("storyAuthor")}
              </footer>
            </blockquote>
            <Button asChild variant="default">
              <Link href="/about">{tc("learnMore")}</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="container-page pb-14 md:pb-20">
        <Reveal>
          <SectionHeading
            eyebrow="✿ fresh"
            title={t("newTitle")}
            subtitle={t("newSubtitle")}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/shop?sort=newest">{tc("viewAll")}</Link>
              </Button>
            }
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {newArrivals.items.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} locale={locale} className="h-full" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* WHY */}
      <section className="bg-teal-900 py-14 text-cream md:py-20">
        <div className="container-page">
          <Reveal>
            <div className="mb-10 max-w-xl">
              <h2 className="text-3xl text-cream sm:text-4xl">{t("whyTitle")}</h2>
              <p className="mt-2 text-sm text-cream/70">{t("categoriesSubtitle")}</p>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(({ Icon, title, body, tone }, i) => (
              <Reveal key={title} delay={i * 0.07}>
                <div className="flex h-full flex-col gap-3 rounded-card border border-cream/10 bg-cream/5 p-5 backdrop-blur transition hover:bg-cream/10">
                  <span className={`flex size-11 items-center justify-center rounded-2xl ${tone} text-teal-900`}>
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-lg text-cream">{title}</h3>
                  <p className="text-sm leading-relaxed text-cream/65">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="container-page py-14 md:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="★ loved"
            title={t("bestTitle")}
            subtitle={t("bestSubtitle")}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/shop">{tc("viewAll")}</Link>
              </Button>
            }
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {bestSellers.items.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} locale={locale} className="h-full" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-lavender/15 py-14 md:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="♡ reviews"
              title={t("testimonialsTitle")}
              subtitle={t("testimonialsSubtitle")}
            />
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.07}>
                <figure className="flex h-full flex-col gap-3 rounded-card border border-white bg-white p-6 shadow-card">
                  <div className="flex gap-0.5">
                    {Array.from({ length: item.rating }).map((_, s) => (
                      <Star key={s} className="size-3.5 fill-teddy text-teddy" />
                    ))}
                  </div>
                  <blockquote className="flex-1 text-sm leading-relaxed text-ink/80">
                    {isAr ? item.message_ar : item.message_en ?? item.message_ar}
                  </blockquote>
                  <figcaption className="flex items-center gap-2 border-t border-line pt-3">
                    <span className="flex size-8 items-center justify-center rounded-full bg-turquoise/25 text-xs font-bold text-teal-900">
                      {(isAr ? item.name_ar : item.name_en ?? item.name_ar).slice(0, 1)}
                    </span>
                    <span className="text-xs font-semibold text-teal-900">
                      {isAr ? item.name_ar : item.name_en ?? item.name_ar}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="container-page py-14 md:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-turquoise/20 p-8 md:p-12">
          <div className="pointer-events-none absolute -end-10 -top-10 size-48 rounded-full bg-pink/40 blur-2xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-800">
                <Instagram className="size-4" /> @kraakib
              </span>
              <h2 className="text-3xl text-teal-900 sm:text-4xl">{t("instagramTitle")}</h2>
              <p className="max-w-lg text-sm text-teal-900/70">{t("instagramBody")}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="default">
                  <a href={instagram} target="_blank" rel="noopener noreferrer">
                    <Instagram className="size-4" />
                    {t("instagramCta")}
                  </a>
                </Button>
                <Button asChild variant="cream">
                  <Link href="/contact">
                    <Heart className="size-4" />
                    {tc("contact")}
                  </Link>
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["/images/p-bear-keychain.jpg", "/images/p-gift-boxes.jpg", "/images/p-brooch.jpg", "/images/p-candle.jpg", "/images/p-coasters.jpg", "/images/p-pouch.jpg"].map(
                (src) => (
                  <div
                    key={src}
                    className="relative size-20 overflow-hidden rounded-xl border-2 border-white sm:size-24"
                  >
                    <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
