import type { Metadata } from "next";
import { ogImageFor } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { WhatsappLink } from "@/components/storefront/whatsapp-link";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/storefront/reveal";
import { getSettings, settingValue } from "@/server/services/settings";
import { SettingImage } from "@/components/storefront/setting-image";
import { img, txt } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("title"),
    description: t("intro"),
    openGraph: {
      images: [{ url: ogImageFor(locale), width: 1200, height: 630, type: "image/jpeg" }],
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const settings = await getSettings();
  const whatsapp = settingValue(settings, "whatsapp_number", locale);
  const T = (key: string, fallback = "") => txt(settings, key, locale, fallback);

  const steps = [1, 2, 3].map((i) => ({
    title: T(`about_process${i}`, t(`process${i}` as "processTitle")),
    body: T(`about_process${i}_body`, t(`process${i}Body` as "processTitle")),
  }));

  return (
    <div>
      <section className="shell pt-6 md:pt-10">
        <div className="from-pink-soft via-cream to-cream-50 ring-line relative overflow-hidden rounded-[2rem] bg-gradient-to-bl ring-1">
          {img(settings, "about_hero_image", "") ? (
            <div className="relative h-[34vh] min-h-[240px] w-full md:h-[42vh]">
              <SettingImage
                src={img(settings, "about_hero_image", "")}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover object-[65%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-950/55 via-transparent to-transparent" />
            </div>
          ) : null}
          <div
            className={
              img(settings, "about_hero_image", "")
                ? "absolute inset-x-0 bottom-0 px-6 pb-8 text-center md:pb-10"
                : "px-6 py-14 text-center md:py-20"
            }
          >
            <p
              className={
                img(settings, "about_hero_image", "")
                  ? "eyebrow text-cream mb-2"
                  : "eyebrow mb-2"
              }
            >
              {T("about_eyebrow", t("eyebrow"))}
            </p>
            <h1
              className={
                img(settings, "about_hero_image", "")
                  ? "section-title text-cream text-[2.3rem] md:text-[3.2rem]"
                  : "section-title text-[2.3rem] md:text-[3.2rem]"
              }
            >
              {t("title")}
            </h1>
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-ink-soft text-[15px] leading-loose">
            {T("about_intro", t("intro"))}
          </p>
        </div>

        <div className="mt-14 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]">
              <SettingImage
                src={img(settings, "about_image", "")}
                alt={T("about_story_title", t("storyTitle"))}
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-8 md:pt-8">
            <div>
              <p className="eyebrow mb-2">01</p>
              <h2 className="display-md text-ink">
                {T("about_story_title", t("storyTitle"))}
              </h2>
              <p className="text-ink-soft mt-3 text-[13.5px] leading-loose whitespace-pre-line">
                {T("about_story", t("storyBody"))}
              </p>
            </div>
            <div>
              <p className="eyebrow mb-2">02</p>
              <h2 className="display-md text-ink">
                {T("about_philosophy_title", t("philosophyTitle"))}
              </h2>
              <p className="text-ink-soft mt-3 text-[13.5px] leading-loose whitespace-pre-line">
                {T("about_philosophy", t("philosophyBody"))}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* owner */}
      <section className="border-line bg-gold-tint border-y">
        <div className="shell grid items-center gap-8 py-14 md:grid-cols-[auto_1fr] md:py-20">
          <Reveal>
            <div className="relative size-40 overflow-hidden md:size-52">
              <SettingImage
                src={img(settings, "owner_image", "")}
                alt={T("owner_name", t("ownerTitle"))}
                fill
                sizes="208px"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="max-w-xl">
            <p className="eyebrow mb-2">{T("owner_role", t("ownerRole"))}</p>
            <h2 className="text-ink text-[1.6rem] leading-snug font-extrabold">
              {T("owner_name", t("ownerTitle"))}
            </h2>
            <p className="text-ink-soft mt-3 text-[13.5px] leading-loose whitespace-pre-line">
              {T("owner_bio", t("ownerBody"))}
            </p>
            <Button asChild className="mt-6">
              <WhatsappLink number={whatsapp} source="about">
                {tc("contact")}
              </WhatsappLink>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* process */}
      <section className="shell py-14 md:py-20">
        <p className="eyebrow mb-3 text-center">
          {T("about_process_title", t("processTitle"))}
        </p>
        <div className="border-line bg-line grid gap-px border-y md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="bg-paper p-6 md:p-8">
              <span className="text-teddy text-[10px] font-semibold tracking-[0.24em] uppercase">
                0{i + 1}
              </span>
              <h3 className="text-ink mt-2 text-[15px] font-medium">{step.title}</h3>
              <p className="text-muted mt-2 text-[12.5px] leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell pb-16">
        <div className="relative overflow-hidden bg-teal-900 px-6 py-14 text-center">
          <p className="eyebrow !text-turquoise mb-3">{T("brand_name", tc("brand"))}</p>
          <h2 className="text-cream text-[1.7rem] leading-snug font-extrabold">
            {tc("tagline")}
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild variant="cream">
              <Link href="/shop">{tc("shopNow")}</Link>
            </Button>
            <Button asChild variant="light">
              <Link href="/contact">{tc("contact")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
