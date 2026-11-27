"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Product } from "@/lib/types";
import { getTranslation } from "@/lib/translations";
import { resolveStorefrontMediaUrl } from "@/lib/api";
import AddToCartButton from "./AddToCartButton";
import BuyNowButton from "./BuyNowButton";

interface ProductCarouselProps {
  products: Product[];
  title: string;
  locale: string;
}

export default function ProductCarousel({ products, title, locale }: ProductCarouselProps) {
  const t = getTranslation(locale);
  const isRtl = locale === "ar";
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) return null;

  const handleScroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const containerWidth = container.clientWidth;
    const scrollAmount = containerWidth * 0.75;

    const multiplier = direction === "right" ? 1 : -1;
    container.scrollBy({
      left: scrollAmount * multiplier,
      behavior: "smooth",
    });
  };

  return (
    <div className="py-6 border-b border-outline-variant last:border-b-0">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl md:text-2xl font-bold font-headline text-on-surface flex items-center gap-2.5">
          <span className="w-1.5 h-6 bg-primary rounded-md"></span>
          {title}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => handleScroll(isRtl ? "right" : "left")}
            className="p-2.5 rounded-xl border border-outline-variant bg-white text-on-surface hover:text-primary hover:border-primary transition-all flex items-center justify-center cursor-pointer shadow-2xs"
            aria-label="Previous Products"
          >
            <span className="material-symbols-outlined text-sm">
              {isRtl ? "chevron_right" : "chevron_left"}
            </span>
          </button>
          <button
            onClick={() => handleScroll(isRtl ? "left" : "right")}
            className="p-2.5 rounded-xl border border-outline-variant bg-white text-on-surface hover:text-primary hover:border-primary transition-all flex items-center justify-center cursor-pointer shadow-2xs"
            aria-label="Next Products"
          >
            <span className="material-symbols-outlined text-sm">
              {isRtl ? "chevron_left" : "chevron_right"}
            </span>
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {products.map((product) => {
          const translation =
            product.translations[locale as "en" | "ar"] || product.translations.en || {};
          const rawImage =
            product.imageUrls && product.imageUrls.length > 0
              ? product.imageUrls[0]
              : product.imageUrl;
          const displayImage = resolveStorefrontMediaUrl(rawImage);
          const discountPercentage = product.salePrice
            ? Math.round(((product.price - product.salePrice) / product.price) * 100)
            : 0;
          const brandName =
            product.brand?.translations?.find((tr: any) => tr.locale === locale)?.name ||
            product.brand?.translations?.[0]?.name ||
            product.brand?.slug;

          return (
            <div
              key={product.id}
              className="w-72 md:w-80 shrink-0 snap-start flex flex-col rounded-2xl border border-outline-variant bg-white shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-300 group relative overflow-hidden"
            >
              {discountPercentage > 0 && (
                <span
                  className={`absolute top-4 z-10 px-2.5 py-1 text-[10px] font-bold bg-primary text-white rounded-full shadow-xs ${
                    isRtl ? "right-4" : "left-4"
                  }`}
                >
                  {discountPercentage}% {t.percentOff}
                </span>
              )}
              {product.isFreeDelivery && (
                <span
                  className={`absolute top-4 z-10 px-2.5 py-1 text-[10px] font-bold bg-emerald-600 text-white rounded-full shadow-xs ${
                    discountPercentage > 0
                      ? isRtl
                        ? "right-24"
                        : "left-24"
                      : isRtl
                      ? "right-4"
                      : "left-4"
                  }`}
                >
                  {t.freeDelivery}
                </span>
              )}

              <Link
                href={`/${locale}/products/${product.slug}`}
                className="flex-1 flex flex-col cursor-pointer"
              >
                <div className="h-56 bg-secondary w-full flex items-center justify-center border-b border-outline-variant p-6 relative overflow-hidden">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={translation.name}
                      className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full border-4 border-primary/20 flex items-center justify-center text-primary text-xl font-bold">
                      BP
                    </div>
                  )}

                  {product.brand && (
                    <div
                      className={`absolute bottom-2.5 ${
                        isRtl ? "left-2.5" : "right-2.5"
                      } bg-white/95 border border-outline-variant rounded-lg px-2 py-1 flex items-center gap-1.5 shadow-2xs`}
                    >
                      {product.brand.logoUrl ? (
                        <img
                          src={resolveStorefrontMediaUrl(product.brand.logoUrl)}
                          alt={brandName || "Brand"}
                          className="h-4 w-auto max-w-[60px] object-contain"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-on-surface-variant">
                          {brandName}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5 text-left rtl:text-right">
                    <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                      {translation.name}
                    </h4>
                    <p className="text-xs text-on-surface-variant line-clamp-2 h-8 leading-relaxed">
                      {translation.description}
                    </p>
                  </div>
                </div>
              </Link>

              <div className="px-5 py-3.5 flex justify-between items-center border-t border-outline-variant bg-secondary/40">
                <div className="flex flex-col text-left rtl:text-right">
                  {product.salePrice ? (
                    <>
                      <span className="text-[10px] text-on-surface-variant line-through font-mono">
                        {product.price} {t.currency}
                      </span>
                      <span className="text-sm font-bold text-primary font-mono">
                        {product.salePrice} {t.currency}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-bold text-on-surface font-mono">
                      {product.price} {t.currency}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 relative z-10">
                  <BuyNowButton product={product} locale={locale} />
                  <AddToCartButton product={product} locale={locale} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
