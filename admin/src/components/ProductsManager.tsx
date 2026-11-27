"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/api";
import AdminProductPreviewDrawer from "./AdminProductPreviewDrawer";
import { useLanguage } from "@/lib/LanguageContext";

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
  status: 'draft' | 'published' | 'archived';
  categorySlug: string;
  imageUrl?: string | null;
  imageUrls?: string[];
  missingFields?: string[];
  createdBy?: { id: string; email: string; fullName: string } | null;
}

const MISSING_FIELD_LABELS: Record<string, { en: string; ar: string }> = {
  category: { en: "Category", ar: "التصنيف" },
  brand: { en: "Brand", ar: "العلامة التجارية" },
  images: { en: "Product Image", ar: "صورة المنتج" },
  name_en: { en: "English Name", ar: "الاسم بالإنجليزية" },
  name_ar: { en: "Arabic Name", ar: "الاسم بالعربية" },
  description_en: { en: "English Description", ar: "الوصف بالإنجليزية" },
  description_ar: { en: "Arabic Description", ar: "الوصف بالعربية" },
};

function MissingDataDot({ missingFields, locale }: { missingFields: string[]; locale: string }) {
  const [showPopover, setShowPopover] = useState(false);
  if (!missingFields || missingFields.length === 0) return null;

  const isAr = locale === "ar";

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setShowPopover(!showPopover); }}
        className="w-3.5 h-3.5 rounded-full bg-yellow-400 cursor-pointer animate-pulse shadow-[0_0_8px_rgba(250,204,21,0.6)] hover:shadow-[0_0_14px_rgba(250,204,21,0.8)] transition-shadow flex items-center justify-center"
        title={isAr ? "بيانات ناقصة" : "Missing data"}
      >
        <span className="text-[8px] font-bold text-black">!</span>
      </button>
      {showPopover && (
        <div 
          className={`absolute top-6 z-50 w-56 p-3 rounded-xl border border-yellow-500/30 bg-surface-container-high shadow-xl backdrop-blur-sm ${isAr ? "right-0" : "left-0"}`}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider mb-2">
            {isAr ? "بيانات ناقصة:" : "Missing Info:"}
          </p>
          <ul className="space-y-1">
            {missingFields.map((field) => (
              <li key={field} className="flex items-center gap-1.5 text-[11px] text-on-surface-variant">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0"></span>
                {MISSING_FIELD_LABELS[field]?.[isAr ? "ar" : "en"] || field}
              </li>
            ))}
          </ul>
          <button
            onClick={() => setShowPopover(false)}
            className="mt-2 text-[10px] text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            {isAr ? "إغلاق" : "Close"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { locale, t } = useLanguage();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/products");
      if (res.ok) {
        const body = await res.json();
        setProducts(body.data ?? body);
      } else {
        setError("Failed loading products from NestJS.");
      }
    } catch (err) {
      setError("Unable to connect to NestJS API (port 5000).");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (selectedProduct?.id === id) {
          setSelectedProduct(null);
        }
        fetchProducts();
      } else {
        alert("Failed to delete product.");
      }
    } catch (err) {
      alert("Error contacting API.");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (p) =>
      p.translations?.en?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.translations?.ar?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">{t.productCatalog}</h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.catalogSubtitle}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
          />
          <Link
            href="/products/new"
            className="px-4 py-2.5 rounded-lg text-xs font-semibold text-on-primary bg-primary hover:bg-primary/90 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            {t.addProduct}
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingProducts}
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 relative items-start w-full animate-in fade-in duration-300">
          <div className={`transition-all duration-300 w-full ${selectedProduct ? "lg:w-7/12 shrink-0" : "lg:w-full"}`}>
            <div className="border border-outline-variant rounded-2xl overflow-hidden bg-surface-container-high/20 h-fit">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-outline-variant text-xs text-left transition-shadow hover:shadow-lg">
                  <thead className="bg-surface-container-high/60 text-on-surface-variant font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">{t.colName}</th>
                      <th className="px-6 py-4">{t.colSlug}</th>
                      <th className="px-6 py-4">{t.colPrice}</th>
                      <th className="px-6 py-4">{t.colCategory}</th>
                      <th className="px-6 py-4">{t.colStatus}</th>
                      <th className="px-6 py-4">{t.colAddedBy || "Added By"}</th>
                      <th className="px-6 py-4 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-surface-container-high/20 transition-colors">
                        <td className="px-6 py-4 font-semibold text-on-surface">
                          <div className="flex items-center gap-3">
                            {product.imageUrl ? (
                              <img 
                                src={product.imageUrl} 
                                alt={product.translations?.en?.name || "Product"} 
                                className="w-10 h-10 object-cover rounded-lg border border-outline-variant bg-secondary"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg border border-red-500/30 bg-red-500/5 flex items-center justify-center text-red-400" title={locale === "ar" ? "لا توجد صورة" : "No image"}>
                                <span className="material-symbols-outlined text-sm">hide_image</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <div>
                                <span className="block">{product.translations?.en?.name || "Untitled Product"}</span>
                                <span className="text-[10px] text-on-surface-variant font-mono">ID: {product.id}</span>
                              </div>
                              <MissingDataDot missingFields={product.missingFields || []} locale={locale} />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-on-surface-variant font-mono">{product.slug}</td>
                        <td className="px-6 py-4 font-semibold">
                          {product.salePrice ? (
                            <span className="text-primary">{product.salePrice} EGP</span>
                          ) : (
                            <span>{product.price} EGP</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-on-surface-variant">{product.categorySlug || <span className="text-yellow-400 italic text-[10px]">—</span>}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            product.status === "published" 
                              ? "bg-green-400/10 text-green-400" 
                              : product.status === "draft" 
                                ? "bg-yellow-400/10 text-yellow-400" 
                                : "bg-red-400/10 text-red-400"
                          }`}>
                            {product.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-on-surface-variant">
                          {product.createdBy?.fullName || (locale === "ar" ? "بيانات النظام" : "Seed Data")}
                        </td>
                        <td className={`px-6 py-4 text-right space-x-3 ${locale === "ar" ? "space-x-reverse" : ""}`}>
                          <button 
                            onClick={() => setSelectedProduct(product)}
                            className="text-green-400 hover:text-green-500 hover:underline text-xs font-semibold cursor-pointer mx-1.5"
                          >
                            {t.actionView}
                          </button>
                          <Link 
                            href={`/products/${product.id}`}
                            className="text-primary hover:underline text-xs font-semibold mx-1.5"
                          >
                            {t.actionEdit}
                          </Link>
                          {deletingId === product.id ? (
                            <span className="inline-flex gap-2 mx-1.5">
                              <button
                                onClick={() => {
                                  handleDelete(product.id);
                                  setDeletingId(null);
                                }}
                                className="text-red-500 hover:text-red-600 text-xs font-bold hover:underline cursor-pointer"
                              >
                                {t.confirm}
                              </button>
                              <button
                                onClick={() => setDeletingId(null)}
                                className="text-on-surface-variant hover:text-on-surface text-xs font-semibold hover:underline cursor-pointer"
                              >
                                {t.cancel}
                              </button>
                            </span>
                          ) : (
                            <button 
                              onClick={() => setDeletingId(product.id)}
                              className="text-red-400 hover:text-red-500 text-xs font-semibold cursor-pointer mx-1.5"
                            >
                              {t.actionDelete}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {selectedProduct && (
            <AdminProductPreviewDrawer
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
            />
          )}
        </div>
      )}
    </div>
  );
}

