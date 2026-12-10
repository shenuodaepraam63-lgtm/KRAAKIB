"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2, Minus, Plus, ShoppingBag, MessageCircle } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } =
    useCartStore();
  const total = totalPrice();

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-page flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-muted" />
        </div>
        <h1 className="text-2xl font-bold text-primary mb-2">السلة فارغة</h1>
        <p className="text-muted mb-8">لم تضف أي منتجات بعد</p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-primary text-accent font-bold px-8 py-3.5 rounded-btn hover:bg-primary-soft transition-colors"
        >
          تصفح المنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-primary">السلة</h1>
        <button
          onClick={clearCart}
          className="text-sm text-muted hover:text-red-500 transition-colors"
        >
          إفراغ السلة
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div
            key={item.product.id}
            className="flex gap-4 bg-card rounded-card border border-border p-4 shadow-card"
          >
            <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-page shrink-0">
              <Image
                src={item.product.image}
                alt={item.product.nameAr}
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-ink truncate">
                {item.product.nameAr}
              </h3>
              <p className="text-sm text-muted">
                {formatPrice(item.product.price)}
              </p>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="w-8 h-8 flex items-center justify-center hover:bg-page"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    className="w-8 h-8 flex items-center justify-center hover:bg-page"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-primary">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-1.5 text-muted hover:text-red-500 transition-colors"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-card rounded-card border border-border p-6 shadow-card">
        <div className="flex items-center justify-between text-lg font-bold text-primary mb-6">
          <span>الإجمالي</span>
          <span>{formatPrice(total)}</span>
        </div>

        <a
          href={buildWhatsAppOrderUrl(items, total)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-btn transition-colors text-lg"
        >
          <MessageCircle className="w-6 h-6" />
          اطلب عبر واتساب
        </a>

        <p className="text-center text-xs text-muted mt-3">
          هيفتح واتساب برسالة جاهزة فيها تفاصيل طلبك
        </p>
      </div>
    </div>
  );
}
