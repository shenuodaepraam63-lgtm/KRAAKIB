import { permanentRedirect } from "next/navigation";

/** Legacy path kept for SEO — /category/[slug] → /collections/[slug] */
export default async function LegacyCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  permanentRedirect(`/${locale}/collections/${slug}`);
}
