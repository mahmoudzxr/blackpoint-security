"use client";

import React, { useState } from "react";
import { useCart } from "@/lib/CartContext";
import { getTranslation } from "@/lib/translations";
import { Product } from "@/lib/types";

interface Props {
  product: Product;
  locale: string;
}

export default function AddToCartButton({ product, locale }: Props) {
  const { addToCart } = useCart();
  const t = getTranslation(locale);
  const [added, setAdded] = useState(false);

  const translation = product.translations[locale as "en" | "ar"] || product.translations.en;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: translation.name,
      price: product.salePrice || product.price,
      imageUrl: product.imageUrl,
      slug: product.slug,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      onClick={handleAdd}
      title={t.addToCart}
      className={`p-2.5 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer border ${
        added
          ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
          : "bg-white text-on-surface border-outline-variant hover:border-primary hover:text-primary"
      }`}
    >
      <span className="material-symbols-outlined text-sm font-bold">
        {added ? "check" : "shopping_cart"}
      </span>
    </button>
  );
}
