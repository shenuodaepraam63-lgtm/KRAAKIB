import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProductById, products } from "@/lib/products";
import { formatPrice } from "@/lib/utils";
import AddToCartButton from "./AddToCartButton";
import ProductCard from "@/components/ProductCard";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: "منتج غير موجود" };
  return {
    title: `${product.nameAr} | KRAAKIB STORE`,
    description: product.descriptionAr,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  const related = products.filter((p) => p.id !== id).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Link
        href="/products"
        className="inline-flex items-center gap-1 text-muted hover:text-accent text-sm mb-6 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        العودة للمنتجات
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="relative aspect-square rounded-card overflow-hidden bg-page border border-border shadow-card">
          <Image
            src={product.image}
            alt={product.nameAr}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          {product.isNew && (
            <span className="absolute top-4 right-4 bg-accent text-primary text-sm font-bold px-3 py-1.5 rounded-full">
              جديد
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-primary mb-1">{product.nameAr}</h1>
          <p className="text-muted mb-4">{product.name}</p>

          <div className="text-3xl font-bold text-primary mb-6">
            {formatPrice(product.price)}
          </div>

          <p className="text-ink/80 leading-relaxed mb-8">
            {product.descriptionAr}
          </p>

          <div className="flex items-center gap-3 mb-6 text-sm">
            <span
              className={`px-3 py-1 rounded-full font-medium ${
                product.stock > 0
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {product.stock > 0 ? `متوفر (${product.stock})` : "نفد المخزون"}
            </span>
            {product.isBestSeller && (
              <span className="bg-gold/20 text-gold-dark px-3 py-1 rounded-full font-medium">
                الأكثر مبيعاً
              </span>
            )}
          </div>

          <AddToCartButton product={product} />
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-primary mb-6">منتجات مشابهة</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
