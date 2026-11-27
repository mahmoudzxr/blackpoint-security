"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/lib/types";
import { getTranslation } from "@/lib/translations";
import { resolveStorefrontMediaUrl } from "@/lib/api";
import AddToCartButton from "./AddToCartButton";
import BuyNowButton from "./BuyNowButton";

interface ProductCatalogProps {
  products: Product[];
  categories: any[];
  brands: any[];
  locale: string;
  initialCategory: string;
  initialSearch: string;
  initialBrandSlug?: string;
}

export default function ProductCatalog({
  products,
  categories,
  brands = [],
  locale,
  initialCategory,
  initialSearch,
  initialBrandSlug = "",
}: ProductCatalogProps) {
  const t = getTranslation(locale);
  const isRtl = locale === "ar";

  // State variables for filtering
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    if (!initialBrandSlug) return [];
    const matched = brands.find((b) => b.slug === initialBrandSlug);
    return matched ? [matched.id] : [];
  });
  const [filterSpecialOffers, setFilterSpecialOffers] = useState(false);
  const [filterFreeDelivery, setFilterFreeDelivery] = useState(false);
  const [filterInStockOnly, setFilterInStockOnly] = useState(false);
  const [selectedSpecFilters, setSelectedSpecFilters] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState(initialSearch || "");
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [sortBy, setSortBy] = useState("newest");

  // Product Comparison State (up to 4 products)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    setSelectedCategories(initialCategory ? [initialCategory] : []);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialSearch || "");
  }, [initialSearch]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => {
      const translation = cat.translations?.find((tr: any) => tr.locale === locale);
      map.set(cat.slug, translation ? translation.name : cat.slug);
    });
    return map;
  }, [categories, locale]);

  const brandMap = useMemo(() => {
    const map = new Map<string, string>();
    brands?.forEach((b) => {
      const translation = b.translations?.find((tr: any) => tr.locale === locale);
      map.set(b.id, translation ? translation.name : b.slug);
    });
    return map;
  }, [brands, locale]);

  // Extract dynamic technical specification filters from actual products
  const availableSpecOptions = useMemo(() => {
    const specMap = new Map<string, Set<string>>();
    products.forEach((p) => {
      const list = p.specifications?.[locale as "en" | "ar"] || p.specifications?.en || [];
      if (Array.isArray(list)) {
        list.forEach((item: { key?: string; value?: string }) => {
          const k = item?.key?.trim();
          const v = item?.value?.trim();
          if (k && v && v.length <= 40) {
            if (!specMap.has(k)) specMap.set(k, new Set());
            specMap.get(k)!.add(v);
          }
        });
      }
    });
    return Array.from(specMap.entries())
      .filter(([, vals]) => vals.size >= 2 && vals.size <= 10)
      .slice(0, 4)
      .map(([key, vals]) => ({ key, values: Array.from(vals) }));
  }, [products, locale]);

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.categorySlug));
    }

    if (selectedBrands.length > 0) {
      result = result.filter((p) => p.brand?.id && selectedBrands.includes(p.brand.id));
    }

    if (filterSpecialOffers) {
      result = result.filter((p) => p.salePrice && p.salePrice < p.price);
    }

    if (filterFreeDelivery) {
      result = result.filter((p) => p.isFreeDelivery === true);
    }

    if (filterInStockOnly) {
      result = result.filter((p) => (p.stockQuantity ?? 1) > 0);
    }

    // Dynamic Specification Filters
    const activeSpecs = Object.entries(selectedSpecFilters).filter(([, val]) => val !== "");
    if (activeSpecs.length > 0) {
      result = result.filter((p) => {
        const list = p.specifications?.[locale as "en" | "ar"] || p.specifications?.en || [];
        if (!Array.isArray(list)) return false;
        return activeSpecs.every(([reqKey, reqVal]) =>
          list.some((s: any) => s.key?.trim() === reqKey && s.value?.trim() === reqVal)
        );
      });
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((p) => {
        const trans = p.translations?.[locale] || p.translations?.en || {};
        const name = (trans.name || "").toLowerCase();
        const desc = (trans.description || "").toLowerCase();
        const sku = (p.sku || "").toLowerCase();
        return name.includes(query) || desc.includes(query) || sku.includes(query);
      });
    }

    if (minPrice !== "") {
      result = result.filter((p) => (p.salePrice || p.price) >= minPrice);
    }
    if (maxPrice !== "") {
      result = result.filter((p) => (p.salePrice || p.price) <= maxPrice);
    }

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
    } else if (sortBy === "popular") {
      result.sort((a, b) => {
        const scoreA = (a.isBestSeller ? 2 : 0) + (a.isFeatured ? 1 : 0);
        const scoreB = (b.isBestSeller ? 2 : 0) + (b.isFeatured ? 1 : 0);
        return scoreB - scoreA;
      });
    } else if (sortBy === "newest") {
      result.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
    } else if (sortBy === "oldest") {
      result.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return da - db;
      });
    }

    return result;
  }, [
    products,
    selectedCategories,
    selectedBrands,
    filterSpecialOffers,
    filterFreeDelivery,
    filterInStockOnly,
    selectedSpecFilters,
    searchQuery,
    minPrice,
    maxPrice,
    sortBy,
    locale,
  ]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
    });
    return counts;
  }, [products]);

  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      if (p.brand?.id) {
        counts[p.brand.id] = (counts[p.brand.id] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setFilterSpecialOffers(false);
    setFilterFreeDelivery(false);
    setFilterInStockOnly(false);
    setSelectedSpecFilters({});
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        alert(
          isRtl
            ? "يمكنك مقارنة حتى 4 منتجات في نفس الوقت."
            : "You can compare up to 4 products at a time."
        );
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full">
      {/* Left Sidebar Filter Panel */}
      <aside className="w-full lg:w-72 shrink-0 space-y-6">
        <div className="border border-outline-variant rounded-2xl bg-white p-6 space-y-6 shadow-xs">
          <div className="flex justify-between items-center border-b border-outline-variant pb-4">
            <h3 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">filter_list</span>
              {isRtl ? "تصفية المنتجات" : "Filters"}
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {isRtl ? "إعادة ضبط" : "Reset All"}
            </button>
          </div>

          {/* Search Input in Sidebar */}
          <div className="space-y-2">
            <label
              htmlFor="sidebar-search"
              className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block"
            >
              {isRtl ? "البحث" : "Search"}
            </label>
            <div className="relative flex items-center">
              <input
                id="sidebar-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isRtl ? "ابحث بالاسم أو الكود..." : "Name or SKU..."}
                className="w-full bg-secondary border border-outline-variant rounded-xl pl-4 pr-10 rtl:pl-10 rtl:pr-4 py-2.5 text-xs text-on-surface focus:border-primary focus:bg-white focus:outline-none text-left rtl:text-right"
              />
              <span className="material-symbols-outlined absolute right-3 rtl:right-auto rtl:left-3 text-[18px] text-on-surface-variant pointer-events-none">
                search
              </span>
            </div>
          </div>

          {/* Categories Filter */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {isRtl ? "الأقسام" : "Categories"}
            </label>
            <div className="flex flex-col space-y-1">
              <button
                onClick={() => setSelectedCategories([])}
                className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                  selectedCategories.length === 0
                    ? "bg-primary text-white shadow-xs"
                    : "text-on-surface-variant hover:bg-secondary hover:text-primary"
                }`}
              >
                <span>{isRtl ? "كل الأقسام" : "All Categories"}</span>
                <span className="text-[10px] opacity-80">({products.length})</span>
              </button>
              {categories.map((cat) => {
                const name = categoryMap.get(cat.slug) || cat.slug;
                const count = categoryCounts[cat.slug] || 0;
                const isSelected = selectedCategories.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    onClick={() => {
                      setSelectedCategories((prev) =>
                        prev.includes(cat.slug)
                          ? prev.filter((s) => s !== cat.slug)
                          : [...prev, cat.slug]
                      );
                    }}
                    className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary text-white shadow-xs"
                        : "text-on-surface-variant hover:bg-secondary hover:text-primary"
                    }`}
                  >
                    <span>{name}</span>
                    <span className="text-[10px] opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability & Promotions Filter */}
          <div className="space-y-3 border-t border-outline-variant pt-4">
            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {isRtl ? "التوفر والعروض" : "Availability & Offers"}
            </label>
            <div className="flex flex-col space-y-2 text-xs">
              <label className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filterInStockOnly}
                  onChange={(e) => setFilterInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span>{isRtl ? "المتوفر بالمخزون فقط" : "In Stock Only"}</span>
              </label>
              <label className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filterSpecialOffers}
                  onChange={(e) => setFilterSpecialOffers(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span>{t.specialOffers}</span>
              </label>
              <label className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filterFreeDelivery}
                  onChange={(e) => setFilterFreeDelivery(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span>{t.freeDelivery}</span>
              </label>
            </div>
          </div>

          {/* Brands Filter */}
          {brands && brands.length > 0 && (
            <div className="space-y-3 border-t border-outline-variant pt-4">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                {t.brands}
              </label>
              <div className="flex flex-col space-y-2 text-xs max-h-48 overflow-y-auto pr-1">
                {brands.map((b) => {
                  const name = brandMap.get(b.id) || b.slug;
                  const count = brandCounts[b.id] || 0;
                  const isChecked = selectedBrands.includes(b.id);
                  return (
                    <label
                      key={b.id}
                      className="flex items-center justify-between text-on-surface-variant hover:text-on-surface cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setSelectedBrands((prev) =>
                              prev.includes(b.id)
                                ? prev.filter((id) => id !== b.id)
                                : [...prev, b.id]
                            );
                          }}
                          className="w-4 h-4 rounded accent-primary"
                        />
                        {b.logoUrl && (
                          <img
                            src={resolveStorefrontMediaUrl(b.logoUrl)}
                            alt={name}
                            className="h-4 w-6 object-contain"
                          />
                        )}
                        <span>{name}</span>
                      </div>
                      <span className="text-[10px] opacity-75">({count})</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Technical Specification Filters */}
          {availableSpecOptions.length > 0 && (
            <div className="space-y-3 border-t border-outline-variant pt-4">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                {isRtl ? "المواصفات الفنية" : "Technical Specifications"}
              </label>
              {availableSpecOptions.map((specOpt) => (
                <div key={specOpt.key} className="space-y-1">
                  <span className="text-[11px] font-semibold text-on-surface block">
                    {specOpt.key}
                  </span>
                  <select
                    value={selectedSpecFilters[specOpt.key] || ""}
                    onChange={(e) =>
                      setSelectedSpecFilters((prev) => ({
                        ...prev,
                        [specOpt.key]: e.target.value,
                      }))
                    }
                    className="w-full bg-secondary border border-outline-variant rounded-xl px-3 py-1.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="">{isRtl ? "الكل" : "All"}</option>
                    {specOpt.values.map((val) => (
                      <option key={val} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* Price Range Filter */}
          <div className="space-y-2 border-t border-outline-variant pt-4">
            <label
              htmlFor="sidebar-min-price"
              className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block"
            >
              {isRtl ? "نطاق السعر" : "Price Range"}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="sidebar-min-price"
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder={isRtl ? "الأدنى" : "Min"}
                className="w-full bg-secondary border border-outline-variant rounded-xl px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
              <span className="text-on-surface-variant text-xs font-bold">-</span>
              <input
                id="sidebar-max-price"
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder={isRtl ? "الأقصى" : "Max"}
                className="w-full bg-secondary border border-outline-variant rounded-xl px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Sort By Filter */}
          <div className="space-y-2 border-t border-outline-variant pt-4">
            <label
              htmlFor="sidebar-sort"
              className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block"
            >
              {isRtl ? "ترتيب حسب" : "Sort By"}
            </label>
            <select
              id="sidebar-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
            >
              <option value="newest">{isRtl ? "الأحدث" : "Newest Arrivals"}</option>
              <option value="popular">{isRtl ? "الأكثر شعبية" : "Most Popular"}</option>
              <option value="price-asc">
                {isRtl ? "السعر: من الأقل للأعلى" : "Price: Low to High"}
              </option>
              <option value="price-desc">
                {isRtl ? "السعر: من الأعلى للأقل" : "Price: High to Low"}
              </option>
              <option value="oldest">{isRtl ? "الأقدم" : "Oldest"}</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Right Grid Area */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 bg-secondary border border-outline-variant rounded-2xl px-5 py-3 text-xs text-on-surface-variant">
          <span className="font-semibold text-on-surface">
            {isRtl
              ? `تم العثور على ${filteredProducts.length} منتج`
              : `Showing ${filteredProducts.length} products`}
          </span>

          {compareIds.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCompareModal(true)}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-white font-bold text-xs cursor-pointer shadow-2xs flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">compare_arrows</span>
                {isRtl
                  ? `مقارنة (${compareIds.length})`
                  : `Compare Selected (${compareIds.length})`}
              </button>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-[11px] text-on-surface-variant hover:text-red-600 underline cursor-pointer"
              >
                {isRtl ? "مسح" : "Clear"}
              </button>
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 border border-outline-variant rounded-2xl bg-white p-8 space-y-4">
            <span className="material-symbols-outlined text-on-surface-variant text-5xl">
              search_off
            </span>
            <p className="text-on-surface text-base font-bold">{t.noProducts}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer"
            >
              {isRtl ? "إعادة ضبط الفلاتر" : "Reset All Filters"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const translation =
                product.translations[locale] || product.translations.en || {};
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
              const isCompared = compareIds.includes(product.id);

              return (
                <div
                  key={product.id}
                  className="bg-white border border-outline-variant hover:border-primary hover:shadow-lg transition-all duration-300 flex flex-col p-5 group rounded-3xl overflow-hidden relative"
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

                  {/* Compare Toggle Button */}
                  <button
                    type="button"
                    onClick={() => toggleCompare(product.id)}
                    title={isRtl ? "قارن هذا المنتج" : "Compare Product"}
                    className={`absolute top-4 z-10 w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                      isRtl ? "left-4" : "right-4"
                    } ${
                      isCompared
                        ? "bg-primary border-primary text-white"
                        : "bg-white/90 border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">compare_arrows</span>
                  </button>

                  <Link
                    href={`/${locale}/products/${product.slug}`}
                    className="relative aspect-square mb-5 rounded-2xl overflow-hidden bg-secondary border border-outline-variant cursor-pointer flex items-center justify-center p-6"
                  >
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={translation.name}
                        className="max-w-full max-h-full object-contain group-hover:scale-105 transition-all duration-500"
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
                  </Link>

                  <div className="flex-grow space-y-2 text-left rtl:text-right">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                        {categoryMap.get(product.categorySlug) || product.categorySlug}
                      </span>
                      {product.sku && (
                        <span className="text-[10px] font-mono text-on-surface-variant">
                          {product.sku}
                        </span>
                      )}
                    </div>
                    <Link href={`/${locale}/products/${product.slug}`}>
                      <h3 className="font-bold text-sm leading-snug text-on-surface group-hover:text-primary transition-colors cursor-pointer line-clamp-2">
                        {translation.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                      {translation.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-outline-variant flex items-center justify-between">
                    <div className="text-left rtl:text-right">
                      <p className="text-[9px] text-on-surface-variant font-bold uppercase mb-0.5">
                        {isRtl ? "السعر" : "Price"}
                      </p>
                      {product.salePrice ? (
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-primary text-base font-black font-headline">
                            {product.salePrice}
                          </span>
                          <span className="text-on-surface-variant text-[10px] line-through font-mono">
                            {product.price}
                          </span>
                          <span className="text-primary text-[10px] font-bold">{t.currency}</span>
                        </div>
                      ) : (
                        <p className="text-on-surface text-base font-black font-headline">
                          {product.price}{" "}
                          <span className="text-primary text-[10px] font-bold">{t.currency}</span>
                        </p>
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
        )}
      </div>

      {/* Product Comparison Modal */}
      {showCompareModal && comparedProducts.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-outline-variant rounded-3xl max-w-5xl w-full p-6 shadow-xl space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3">
              <h3 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">compare_arrows</span>
                {isRtl ? "مقارنة المنتجات" : "Product Comparison"}
              </h3>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant">
                    <th className="p-3 text-left rtl:text-right text-on-surface-variant uppercase w-36">
                      {isRtl ? "المواصفات" : "Feature"}
                    </th>
                    {comparedProducts.map((cp) => {
                      const tr = cp.translations[locale] || cp.translations.en || {};
                      return (
                        <th key={cp.id} className="p-3 text-left rtl:text-right min-w-[180px]">
                          <div className="space-y-2">
                            <div className="h-24 bg-secondary rounded-xl p-2 flex items-center justify-center border border-outline-variant">
                              {cp.imageUrl && (
                                <img
                                  src={resolveStorefrontMediaUrl(cp.imageUrl)}
                                  alt={tr.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              )}
                            </div>
                            <Link
                              href={`/${locale}/products/${cp.slug}`}
                              className="font-bold text-on-surface hover:text-primary block"
                            >
                              {tr.name}
                            </Link>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  <tr>
                    <td className="p-3 font-bold text-on-surface-variant bg-secondary/50">
                      {isRtl ? "السعر" : "Price"}
                    </td>
                    {comparedProducts.map((cp) => (
                      <td key={cp.id} className="p-3 font-bold text-primary font-mono">
                        {cp.salePrice || cp.price} {t.currency}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-on-surface-variant bg-secondary/50">
                      {isRtl ? "الماركة" : "Brand"}
                    </td>
                    {comparedProducts.map((cp) => (
                      <td key={cp.id} className="p-3 text-on-surface">
                        {cp.brand ? brandMap.get(cp.brand.id) || cp.brand.slug : "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-on-surface-variant bg-secondary/50">
                      {isRtl ? "المواصفات الفنية" : "Specifications"}
                    </td>
                    {comparedProducts.map((cp) => {
                      const spList =
                        cp.specifications?.[locale as "en" | "ar"] ||
                        cp.specifications?.en ||
                        [];
                      return (
                        <td key={cp.id} className="p-3 align-top">
                          {Array.isArray(spList) && spList.length > 0 ? (
                            <ul className="space-y-1">
                              {spList.map((s: any, idx: number) => (
                                <li key={idx}>
                                  <strong className="text-on-surface">{s.key}:</strong>{" "}
                                  <span className="text-on-surface-variant">{s.value}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            "—"
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
