"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { STOREFRONT_BASE_URL } from "@/lib/api";

interface ProductTranslation {
  name: string;
  description: string;
}

interface ProductSpecification {
  key: string;
  value: string;
}

interface Product {
  id: string;
  slug: string;
  price: number;
  salePrice?: number;
  translations: Record<string, ProductTranslation>;
  specifications?: Record<string, ProductSpecification[]> | null;
  status: "draft" | "published" | "archived";
  categorySlug: string;
  imageUrl?: string | null;
  imageUrls?: string[];
}

interface AdminProductPreviewDrawerProps {
  product: Product;
  onClose: () => void;
}

export default function AdminProductPreviewDrawer({
  product,
  onClose,
}: AdminProductPreviewDrawerProps) {
  const { locale, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"en" | "ar">("en");

  const translation = product.translations[activeTab] || product.translations.en || { name: "", description: "" };
  const specs = product.specifications?.[activeTab] || product.specifications?.en || [];
  const displayImage = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : product.imageUrl;

  const statusColors = {
    published: "bg-green-500/10 text-green-400 border border-green-500/20",
    draft: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
    archived: "bg-red-500/10 text-red-400 border border-red-500/20",
  };

  const statusLabels = {
    published: t.publishedOpt || "Published",
    draft: t.draftOpt || "Draft",
    archived: t.archivedOpt || "Archived",
  };

  return (
    <div 
      className="w-full lg:w-5/12 border border-outline-variant rounded-2xl bg-surface-container-high/40 backdrop-blur-md p-6 space-y-6 animate-in slide-in-from-right duration-300 h-fit sticky top-6 shadow-xl flex flex-col"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-outline-variant pb-4">
        <div>
          <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider">
            {t.quickPreviewTitle || "Quick Preview"}
          </h3>
          <p className="text-[10px] text-on-surface-variant font-mono mt-0.5">
            ID: {product.id}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Live View Button */}
          <a
            href={`${STOREFRONT_BASE_URL}/${activeTab}/products/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-500/30 bg-green-500/10 hover:bg-green-500/25 text-green-400 text-xs font-semibold cursor-pointer transition-all duration-200"
          >
            <span className="material-symbols-outlined text-xs">open_in_new</span>
            {t.liveViewBtn || "Live View"}
          </a>
          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center border border-outline-variant hover:border-primary hover:text-primary transition-colors cursor-pointer text-on-surface"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      </div>

      {/* Main Details Panel */}
      <div className="space-y-6">
        {/* Product Image and Meta */}
        <div className="flex gap-4 items-start">
          <div className="w-24 h-24 rounded-xl border border-outline-variant bg-secondary flex items-center justify-center p-2 shrink-0 overflow-hidden">
            {displayImage ? (
              <img
                src={displayImage}
                alt={product.translations.en?.name || "Product"}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="text-on-surface-variant flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-xl">image</span>
                <span className="text-[8px] uppercase tracking-wider font-mono">{t.noImageLabel || "No Image"}</span>
              </div>
            )}
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${statusColors[product.status]}`}>
                {statusLabels[product.status] || product.status}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-primary/10 text-primary border border-primary/20">
                {product.categorySlug}
              </span>
            </div>
            <div className="text-xs text-on-surface-variant font-mono">
              {t.colSlug || "Slug"}: <span className="text-on-surface">{product.slug}</span>
            </div>
            <div className="flex items-baseline gap-2">
              {product.salePrice ? (
                <>
                  <span className="text-sm font-bold text-primary">{product.salePrice} {t.currency || "EGP"}</span>
                  <span className="text-[10px] text-on-surface-variant line-through">{product.price} {t.currency || "EGP"}</span>
                </>
              ) : (
                <span className="text-sm font-bold text-on-surface">{product.price} {t.currency || "EGP"}</span>
              )}
            </div>
          </div>
        </div>

        {/* Translation Language Switcher Tabs */}
        <div className="flex border-b border-outline-variant/60">
          <button
            onClick={() => setActiveTab("en")}
            className={`flex-1 pb-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === "en"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.englishDetailsTab || "English Details"}
          </button>
          <button
            onClick={() => setActiveTab("ar")}
            className={`flex-1 pb-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === "ar"
                ? "border-primary text-primary font-headline"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.arabicDetailsTab || "تفاصيل العربية"}
          </button>
        </div>

        {/* Translation Content */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">
              {t.productNameLabel || "Product Name"}
            </span>
            <h4 className={`text-base font-bold text-on-surface ${activeTab === "ar" ? "text-right font-headline" : ""}`}>
              {translation.name || <span className="text-red-400 italic">{t.noTranslationAdded || "No translation added"}</span>}
            </h4>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">
              {t.descriptionLabel || "Description"}
            </span>
            <p className={`text-xs text-on-surface-variant leading-relaxed font-light ${activeTab === "ar" ? "text-right font-body" : ""}`}>
              {translation.description || <span className="text-red-400 italic">{t.noTranslationAdded || "No translation added"}</span>}
            </p>
          </div>
        </div>

        {/* Specifications Section */}
        <div className="space-y-3 pt-2 border-t border-outline-variant/60">
          <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold block">
            {t.techSpecsLabel || "Technical Specifications"}
          </span>
          {specs.length === 0 ? (
            <div className="text-center py-4 rounded-xl border border-outline-variant bg-secondary/20 text-[10px] text-on-surface-variant italic">
              {t.noSpecsLocale || "No specifications found for this locale"}
            </div>
          ) : (
            <div className="border border-outline-variant rounded-xl overflow-hidden divide-y divide-outline-variant/60 bg-secondary/15">
              {specs.map((spec, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-center px-4 py-2.5 text-xs ${
                    activeTab === "ar" ? "flex-row-reverse" : ""
                  }`}
                >
                  <span className="text-on-surface-variant font-medium">{spec.key}</span>
                  <span className="text-on-surface font-semibold">{spec.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
