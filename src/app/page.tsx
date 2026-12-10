import Link from "next/link";
import { ArrowLeft, Sparkles, Heart } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getBestSellers, getNewProducts } from "@/lib/products";

export default function HomePage() {
  const bestSellers = getBestSellers();
  const newProducts = getNewProducts();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-10 w-40 h-40 rounded-full bg-accent blur-3xl" />
          <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-gold blur-3xl" />
          <div className="absolute top-1/2 left-1/2 w-32 h-32 rounded-full bg-pink blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-1.5 rounded-full text-sm text-accent mb-6">
            <Sparkles className="w-4 h-4" />
            منتجات يدوية بحب
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">
            <span className="text-accent">كراكيب</span>
            <br />
            <span className="text-2xl md:text-3xl font-medium text-white/90">
              KRAAKIB STORE
            </span>
          </h1>

          <p className="text-white/70 max-w-lg mx-auto mb-8 text-lg">
            متجر هاند ميد متخصص في المنتجات اليدوية اللطيفة والهدايا المميزة
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-accent text-primary font-bold px-8 py-3.5 rounded-btn hover:bg-accent-soft transition-colors shadow-glow"
            >
              تسوق الآن
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-8 py-3.5 rounded-btn hover:bg-white/10 transition-colors"
            >
              من نحن
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">
              الأكثر مبيعاً
            </h2>
            <p className="text-muted text-sm mt-1">المنتجات المفضلة عند عملائنا</p>
          </div>
          <Link
            href="/products"
            className="text-accent hover:text-accent-dark font-medium text-sm flex items-center gap-1"
          >
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Banner */}
      <section className="bg-gradient-to-l from-primary to-primary-soft text-white py-12">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
              <Heart className="w-7 h-7 text-accent" />
            </div>
            <div>
              <h3 className="text-xl font-bold">مصنوع بحب يدوياً</h3>
              <p className="text-white/70 text-sm">كل قطعة فريدة ومميزة</p>
            </div>
          </div>
          <Link
            href="https://wa.me/201552992003"
            target="_blank"
            className="bg-accent text-primary font-bold px-6 py-3 rounded-btn hover:bg-accent-soft transition-colors"
          >
            اطلب عبر واتساب
          </Link>
        </div>
      </section>

      {/* New Products */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-primary">
              منتجات جديدة
            </h2>
            <p className="text-muted text-sm mt-1">أحدث الإضافات في المتجر</p>
          </div>
          <Link
            href="/products"
            className="text-accent hover:text-accent-dark font-medium text-sm flex items-center gap-1"
          >
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {newProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
