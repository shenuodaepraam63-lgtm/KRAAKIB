"use client";

import { useState } from "react";
import { ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { Product } from "@/lib/types";
import { useCartStore } from "@/lib/store";

export default function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  if (product.stock <= 0) {
    return (
      <button
        disabled
        className="w-full py-3.5 rounded-btn bg-gray-200 text-gray-500 font-bold cursor-not-allowed"
      >
        نفد المخزون
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center border border-border rounded-btn overflow-hidden">
          <button
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-page transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-12 text-center font-semibold">{qty}</span>
          <button
            onClick={() => setQty(Math.min(product.stock, qty + 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-page transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleAdd}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-btn font-bold transition-all ${
            added
              ? "bg-green-500 text-white"
              : "bg-primary text-accent hover:bg-primary-soft"
          }`}
        >
          {added ? (
            <>
              <Check className="w-5 h-5" />
              تمت الإضافة
            </>
          ) : (
            <>
              <ShoppingBag className="w-5 h-5" />
              أضف للسلة
            </>
          )}
        </button>
      </div>
    </div>
  );
}
