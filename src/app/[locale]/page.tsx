import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight, ArrowRight, Instagram, Plus, Quote } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/storefront/reveal";
import { ProductCard, AllProductsCard } from "@/components/storefront/product-card";
import { CategoryCard } from "@/components/storefront/category-card";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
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

  const [
    categories,
    featured,
    newArrivals,
    bestSellers,
    testimonials,
    banners,
    settings,
  ] = await Promise.all([
    getCategories(),
    getProducts({ onlyFeatured: true, limit: 8 }),
    getProducts({ onlyNew: true, limit: 4 }),
    getProducts({ onlyBestSeller: true, limit: 4 }),
    getTestimonials(),
    getBanners(),
    getSettings(),
  ]);

  const banner = banners[0];
  const instagram = settingValue(settings, "instagram_url", locale);
  const lookPieces = featured.items.slice(0, 4);
  const gridItems = featured.items.slice(0, 7);

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative">
        <div className="relative h-[68vh] min-h-[520px] w-full overflow-hidden md:h-[82vh]">
          <Image
            src={banner?.image_url || "/images/hero-editorial.jpg"}
            alt={isAr ? (banner?.title_ar ?? "") : (banner?.title_en ?? "")}
            fill
            priority
            sizes="100vw"
            className="animate-slow-zoom object-cover object-[70%_center]"
          />
          <div className="from-paper/95 via-paper/60 absolute inset-0 bg-gradient-to-r to-transparent rtl:bg-gradient-to-l" />
        </div>

        <div className="shell absolute inset-0 flex items-center">
          <div className="max-w-xl">
            <Reveal>
              <p className="eyebrow mb-5">{t("heroKicker")}</p>
              <h1 className="display-xl text-ink">
                {t("heroTitleLine1")}
                <br />
                <em className="text-ink not-italic">{t("heroTitleLine2")}</em>
              </h1>
              <p className="text-ink-soft mt-6 max-w-md text-[14px] leading-relaxed">
                {t("heroDesc")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/shop">{t("heroCta")}</Link>
                </Button>
                <Button asChild variant="link" size="lg">
                  <Link href="/about">
                    {t("heroCta2")}
                    <ArrowRight className="size-3.5 rtl:-scale-x-100" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── CATEGORIES ───────── */}
      <section className="shell py-16 md:py-24">
        <Reveal>
          <div className="border-line mb-9 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
            <div>
              <p className="eyebrow mb-2">{tc("categories")}</p>
              <h2 className="display-md text-ink uppercase">{t("catTitle")}</h2>
            </div>
            <p className="text-muted max-w-sm text-[12.5px] leading-relaxed">
              {t("catSubtitle")}
            </p>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {categories.map((category, i) => (
            <Reveal key={category.id} delay={i * 0.06}>
              <CategoryCard category={category} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── PRODUCT GRID ───────── */}
      <section className="shell pb-16 md:pb-24">
        <Reveal>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow mb-2">KRAAKIB</p>
              <h2 className="display-md text-ink max-w-xl uppercase">
                {t("allProductsTitle")}
              </h2>
            </div>
            <Link
              href="/shop"
              className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
            >
              {t("allProductsCta")}
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          <Reveal>
            <AllProductsCard
              locale={locale}
              label={`— ${t("allProductsLabel")}`}
              title={t("allProductsTitle")}
              cta={t("allProductsCta")}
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
              {t("allProductsCta")}
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
          </Button>
        </div>
      </section>

      {/* ───────── SHOP THE LOOK ───────── */}
      <section className="bg-[#f3efe6] py-16 md:py-24">
        <div className="shell">
          <Reveal>
            <div className="mb-8 max-w-lg">
              <p className="eyebrow mb-2">Edit</p>
              <h2 className="display-md text-ink uppercase">{t("lookTitle")}</h2>
              <p className="text-muted mt-3 text-[13px] leading-relaxed">
                {t("lookSubtitle")}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[21/9]">
              <Image
                src="/images/shop-the-look.jpg"
                alt={t("lookTitle")}
                fill
                sizes="100vw"
                className="object-cover"
              />
              <div className="from-ink/50 absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t to-transparent p-5 md:p-7">
                <p className="text-paper text-[10px] font-semibold tracking-[0.24em] uppercase">
                  {String(lookPieces.length).padStart(2, "0")} {t("lookPiecesLabel")}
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
                      src={product.product_images?.[0]?.url ?? "/images/hero.jpg"}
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
                  <span className="border-line-strong text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-paper flex size-6 shrink-0 items-center justify-center border transition">
                    <Plus className="size-3" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── EDITORIAL GALLERY ───────── */}
      <section className="shell py-16 md:py-24">
        <Reveal>
          <h2 className="display-md text-ink mx-auto max-w-2xl text-center">
            {t("editorialTitle")}
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {[
            {
              src: "/images/editorial-1.jpg",
              label: t("editorial1"),
              span: "md:col-span-1",
            },
            {
              src: "/images/editorial-2.jpg",
              label: t("editorial2"),
              span: "md:col-span-1",
            },
            {
              src: "/images/editorial-3.jpg",
              label: t("editorial3"),
              span: "col-span-2 md:col-span-1",
            },
          ].map((item, i) => (
            <Reveal key={item.src} delay={i * 0.07} className={item.span}>
              <div className="group relative aspect-[4/5] overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.label}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <p className="text-paper absolute inset-x-4 bottom-4 text-[10px] font-semibold tracking-[0.22em] uppercase drop-shadow">
                  {item.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── COLLECTION BANNERS ───────── */}
      <section className="space-y-3">
        {[
          {
            image: "/images/banner-collection-1.jpg",
            kicker: t("seasonalKicker"),
            title: t("seasonalTitle"),
            desc: t("seasonalDesc"),
            cta: t("seasonalCta"),
            href: "/shop?sort=newest",
            align: "start",
          },
          {
            image: "/images/shop-the-look.jpg",
            kicker: t("boldKicker"),
            title: t("boldTitle"),
            desc: t("boldDesc"),
            cta: t("boldCta"),
            href: "/collections/gifts",
            align: "end",
          },
          {
            image: "/images/cat-gifts.jpg",
            kicker: t("stapleKicker"),
            title: t("stapleTitle"),
            desc: t("stapleDesc"),
            cta: t("stapleCta"),
            href: "/collections/home",
            align: "start",
          },
        ].map((block, i) => (
          <Reveal key={block.title}>
            <div className="relative h-[62vh] min-h-[420px] w-full overflow-hidden">
              <Image
                src={block.image}
                alt={block.title}
                fill
                sizes="100vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    block.align === "start"
                      ? "linear-gradient(to right, rgba(250,248,244,0.94) 0%, rgba(250,248,244,0.6) 42%, rgba(250,248,244,0) 70%)"
                      : "linear-gradient(to left, rgba(250,248,244,0.94) 0%, rgba(250,248,244,0.6) 42%, rgba(250,248,244,0) 70%)",
                }}
              />
              <div
                className={`shell absolute inset-0 flex items-center ${
                  block.align === "start" ? "justify-start" : "justify-end"
                }`}
              >
                <div className={`max-w-md ${block.align === "end" ? "text-end" : ""}`}>
                  <p className="eyebrow mb-3">{block.kicker}</p>
                  <h2 className="display-md text-ink uppercase">{block.title}</h2>
                  <p className="text-ink-soft mt-3 text-[13px] leading-relaxed">
                    {block.desc}
                  </p>
                  <Button asChild className="mt-6">
                    <Link href={block.href}>
                      {block.cta}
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

      {/* ───────── NEW + BEST ───────── */}
      <section className="shell py-16 md:py-24">
        <Reveal>
          <div className="border-line mb-9 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
            <div>
              <p className="eyebrow mb-2">✧</p>
              <h2 className="display-md text-ink uppercase">{t("newTitle")}</h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
            >
              {tc("viewAll")}
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4">
          {newArrivals.items.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} locale={locale} />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="border-line mt-16 mb-9 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
            <div>
              <p className="eyebrow mb-2">★</p>
              <h2 className="display-md text-ink uppercase">{t("bestTitle")}</h2>
            </div>
            <Link
              href="/shop"
              className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
            >
              {tc("viewAll")}
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4">
          {bestSellers.items.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── BRAND STORY ───────── */}
      <section className="border-line border-y bg-[#f3efe6]">
        <div className="shell grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <Reveal>
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image
                src="/images/editorial-2.jpg"
                alt={t("storyTitle")}
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mb-3">{t("storyTitle")}</p>
            <h2 className="display-md text-ink">{t("storyTitle")}</h2>
            <p className="text-ink-soft mt-4 text-[13.5px] leading-loose">
              {t("storyBody")}
            </p>
            <blockquote className="border-teddy text-ink mt-6 border-s-2 ps-4 text-[14px] italic">
              <Quote className="text-teddy mb-1 size-4" />
              {t("storyQuote")}
              <footer className="text-muted mt-2 text-[10px] font-semibold tracking-[0.2em] uppercase not-italic">
                {t("storyAuthor")}
              </footer>
            </blockquote>
            <Button asChild variant="outline" className="mt-7">
              <Link href="/about">{tc("learnMore")}</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ───────── WHY ───────── */}
      <section className="shell py-16 md:py-20">
        <div className="border-line grid gap-8 border-t pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [t("why1Title"), t("why1Body")],
            [t("why2Title"), t("why2Body")],
            [t("why3Title"), t("why3Body")],
            [t("why4Title"), t("why4Body")],
          ].map(([title, body], i) => (
            <Reveal key={title} delay={i * 0.06}>
              <div>
                <span className="text-teddy text-[10px] font-semibold tracking-[0.24em] uppercase">
                  0{i + 1}
                </span>
                <h3 className="text-ink mt-2 text-[15px] font-medium">{title}</h3>
                <p className="text-muted mt-1.5 text-[12.5px] leading-relaxed">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      <section className="text-cream bg-teal-900 py-16 md:py-24">
        <div className="shell">
          <Reveal>
            <div className="mb-10 max-w-lg">
              <p className="eyebrow !text-turquoise mb-2">{t("testimonialsTitle")}</p>
              <h2 className="display-md text-cream uppercase">
                {t("testimonialsTitle")}
              </h2>
              <p className="text-cream/60 mt-3 text-[13px]">
                {t("testimonialsSubtitle")}
              </p>
            </div>
          </Reveal>
          <div className="bg-cream/15 grid gap-px md:grid-cols-3">
            {testimonials.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.07}>
                <figure className="flex h-full flex-col gap-3 bg-teal-900 p-6">
                  <div className="text-turquoise flex gap-0.5">
                    {Array.from({ length: item.rating }).map((_, s) => (
                      <span key={s}>★</span>
                    ))}
                  </div>
                  <blockquote className="text-cream/80 flex-1 text-[13.5px] leading-relaxed">
                    “{isAr ? item.message_ar : (item.message_en ?? item.message_ar)}”
                  </blockquote>
                  <figcaption className="border-cream/15 text-cream/60 border-t pt-3 text-[10px] font-semibold tracking-[0.2em] uppercase">
                    {isAr ? item.name_ar : (item.name_en ?? item.name_ar)}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── INSTAGRAM ───────── */}
      <section className="shell py-16 md:py-20">
        <Reveal>
          <div className="border-line flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <div>
              <p className="eyebrow mb-2">@kraakib</p>
              <h2 className="display-md text-ink uppercase">{t("instagramTitle")}</h2>
              <p className="text-muted mt-2 max-w-sm text-[13px]">{t("instagramBody")}</p>
            </div>
            <Button asChild variant="outline">
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                <Instagram className="size-3.5" />
                {t("instagramCta")}
              </a>
            </Button>
          </div>
        </Reveal>
        <div className="mt-6 grid grid-cols-3 gap-2 md:grid-cols-6">
          {[
            "/images/p-bear-keychain.jpg",
            "/images/p-gift-boxes.jpg",
            "/images/p-brooch.jpg",
            "/images/p-candle.jpg",
            "/images/p-coasters.jpg",
            "/images/p-pouch.jpg",
          ].map((src) => (
            <a
              key={src}
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 768px) 33vw, 16vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="bg-ink/0 text-paper group-hover:bg-ink/30 absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                <Instagram className="size-5" strokeWidth={1.5} />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ───────── NEWSLETTER ───────── */}
      <section className="border-line relative overflow-hidden border-y">
        <div className="relative h-full">
          <Image
            src="/images/hero-editorial.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[70%_center]"
          />
          <div className="bg-paper/88 absolute inset-0" />
          <div className="shell relative py-16 text-center md:py-24">
            <p className="eyebrow mb-3">{t("newsletterTitle")}</p>
            <h2 className="display-md text-ink mx-auto max-w-xl uppercase">
              {t("newsletterTitle")}
            </h2>
            <p className="text-muted mx-auto mt-3 max-w-md text-[13px] leading-relaxed">
              {t("newsletterBody")}
            </p>
            <div className="mx-auto mt-7 max-w-md">
              <NewsletterForm
                placeholder={t("newsletterPlaceholder")}
                cta={t("newsletterCta")}
                note={t("newsletterNote")}
                successLabel={isAr ? "تم! هنتواصل معاك قريب." : "Subscribed — talk soon."}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
