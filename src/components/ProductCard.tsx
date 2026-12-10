"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Plus } from "lucide-react";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <div className="group bg-card rounded-card shadow-card overflow-hidden border border-border hover:shadow-soft transition-all duration-300">
      <Link href={`/products/${product.id}`} className="block relative aspect-square overflow-hidden bg-page">
        <Image
          src={product.image}
          alt={product.nameAr}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {product.isNew && (
          <span className="absolute top-3 right-3 bg-accent text-primary text-xs font-bold px-2.5 py-1 rounded-full">
            جديد
          </span>
        )}
        {product.isBestSeller && !product.isNew && (
          <span className="absolute top-3 right-3 bg-gold text-primary text-xs font-bold px-2.5 py-1 rounded-full">
            الأكثر مبيعاً
          </span>
        )}
      </Link>

      <div className="p-4">
        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-ink group-hover:text-accent transition-colors line-clamp-1">
            {product.nameAr}
          </h3>
          <p className="text-xs text-muted mt-0.5 line-clamp-1">{product.name}</p>
        </Link>

        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-primary text-lg">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={() => addItem(product)}
            className="w-9 h-9 rounded-full bg-primary text-accent flex items-center justify-center hover:bg-primary-soft hover:scale-105 transition-all active:scale-95"
            aria-label="أضف للسلة"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
