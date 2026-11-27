"use client";

import React from "react";
import { useCart } from "@/lib/CartContext";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/types";

interface BuyNowButtonProps {
  product: Product;
  locale: string;
}

export default function BuyNowButton({ product, locale }: BuyNowButtonProps) {
  const { addToCart } = useCart();
  const router = useRouter();

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const translation =
      product.translations[locale as "en" | "ar"] || product.translations.en || {};

    addToCart({
      id: product.id,
      name: translation.name,
      price: product.salePrice || product.price,
      imageUrl: product.imageUrl,
      slug: product.slug,
    });

    router.push(`/${locale}/checkout`);
  };

  return (
    <button
      onClick={handleBuyNow}
      className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 hover:bg-primary-hover active:scale-95 transition-all shadow-2xs cursor-pointer"
    >
      <span className="material-symbols-outlined text-sm">shopping_bag</span>
      {locale === "ar" ? "اشترِ الآن" : "Buy Now"}
    </button>
  );
}
