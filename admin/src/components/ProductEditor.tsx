"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { adminFetch, API_BASE_URL, resolveMediaUrl } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import FocusKeywordsInput from "./FocusKeywordsInput";

interface ProductTranslation {
  name: string;
  description: string;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
}

interface ProductSpecification {
  key: string;
  value: string;
}

interface ProductMeta {
  warrantyEn?: string;
  warrantyAr?: string;
  datasheetUrl?: string;
}

interface Product {
  id: string;
  slug: string;
  sku?: string;
  price: number;
  salePrice?: number;
  stockQuantity?: number;
  imageUrl: string;
  imageUrls?: string[];
  translations: Record<string, ProductTranslation>;
  specifications: Record<string, any>;
  status: "draft" | "published" | "archived";
  categorySlug: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFreeDelivery?: boolean;
  brand?: { id: string; slug: string; translations?: any[] };
}

export default function ProductEditor() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { locale, t } = useLanguage();
  const isNew = id === "new";
  const imageInputRef = useRef<HTMLInputElement>(null);
  const datasheetInputRef = useRef<HTMLInputElement>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<"general" | "content" | "media" | "seo">("general");
  const [langTab, setLangTab] = useState<"en" | "ar">("en");

  // Form State
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [salePrice, setSalePrice] = useState<number | undefined>(undefined);
  const [stockQuantity, setStockQuantity] = useState<number>(10);
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [category, setCategory] = useState("access-control");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFreeDelivery, setIsFreeDelivery] = useState(false);
  const [warrantyEn, setWarrantyEn] = useState("");
  const [warrantyAr, setWarrantyAr] = useState("");
  const [datasheetUrl, setDatasheetUrl] = useState("");

  const [categories, setCategories] = useState<any[]>([]);
  const [brandId, setBrandId] = useState("");
  const [brands, setBrands] = useState<any[]>([]);
  const [newBrandName, setNewBrandName] = useState("");

  // Localized Content State
  const [nameEn, setNameEn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descAr, setDescAr] = useState("");

  // Specifications State
  const [specsEn, setSpecsEn] = useState<ProductSpecification[]>([]);
  const [specsAr, setSpecsAr] = useState<ProductSpecification[]>([]);

  const handleSpecEnChange = (index: number, field: "key" | "value", value: string) => {
    const updated = [...specsEn];
    updated[index][field] = value;
    setSpecsEn(updated);
  };

  const addSpecEn = () => {
    setSpecsEn([...specsEn, { key: "", value: "" }]);
  };

  const removeSpecEn = (index: number) => {
    setSpecsEn(specsEn.filter((_, i) => i !== index));
  };

  const handleSpecArChange = (index: number, field: "key" | "value", value: string) => {
    const updated = [...specsAr];
    updated[index][field] = value;
    setSpecsAr(updated);
  };

  const addSpecAr = () => {
    setSpecsAr([...specsAr, { key: "", value: "" }]);
  };

  const removeSpecAr = (index: number) => {
    setSpecsAr(specsAr.filter((_, i) => i !== index));
  };

  // SEO State (Localized)
  const [seoEn, setSeoEn] = useState<any>({
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",
    ogImageId: "",
    robots: "index, follow",
    schemaJson: "",
    focusKeyword: "",
  });
  const [seoAr, setSeoAr] = useState<any>({
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",
    ogImageId: "",
    robots: "index, follow",
    schemaJson: "",
    focusKeyword: "",
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingDatasheet, setUploadingDatasheet] = useState(false);
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);

  // Fetch categories & brands
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await adminFetch(`${API_BASE_URL}/v1/categories`);
        if (res.ok) {
          const body = await res.json();
          setCategories(body.data ?? body);
        }
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    const fetchBrands = async () => {
      try {
        const res = await adminFetch(`${API_BASE_URL}/v1/brands`);
        if (res.ok) {
          const body = await res.json();
          setBrands(body.data ?? body);
        }
      } catch (err) {
        console.error("Failed to fetch brands", err);
      }
    };
    fetchCategories();
    fetchBrands();
  }, []);

  // Fetch product details
  useEffect(() => {
    if (isNew) return;

    const fetchProduct = async () => {
      try {
        const res = await adminFetch(`${API_BASE_URL}/v1/admin/products/${id}`);
        if (res.ok) {
          const body = await res.json();
          const data: Product = body.data ?? body;

          setSlug(data.slug);
          setSku(data.sku || "");
          setPrice(data.price);
          setSalePrice(data.salePrice);
          setStockQuantity(data.stockQuantity ?? 10);
          setStatus(data.status);
          setCategory(data.categorySlug);
          setIsFeatured(data.isFeatured || false);
          setIsNewArrival(data.isNewArrival || false);
          setIsBestSeller(data.isBestSeller || false);
          setIsFreeDelivery(data.isFreeDelivery || false);
          setBrandId(data.brand?.id || "");

          setNameEn(data.translations.en?.name || "");
          setDescEn(data.translations.en?.description || "");
          setNameAr(data.translations.ar?.name || "");
          setDescAr(data.translations.ar?.description || "");
          setImageUrls(
            data.imageUrls && data.imageUrls.length > 0
              ? data.imageUrls
              : data.imageUrl
              ? [data.imageUrl]
              : []
          );

          const rawEnSpecs = Array.isArray(data.specifications?.en) ? data.specifications.en : [];
          const rawArSpecs = Array.isArray(data.specifications?.ar) ? data.specifications.ar : [];
          const meta: ProductMeta = data.specifications?.meta || {};

          setSpecsEn(rawEnSpecs);
          setSpecsAr(rawArSpecs);
          setWarrantyEn(
            meta.warrantyEn ||
              rawEnSpecs.find((s: ProductSpecification) => s.key.toLowerCase() === "warranty")?.value ||
              ""
          );
          setWarrantyAr(
            meta.warrantyAr ||
              rawArSpecs.find((s: ProductSpecification) => s.key === "الضمان")?.value ||
              ""
          );
          setDatasheetUrl(meta.datasheetUrl || "");

          // Load SEO
          try {
            const seoRes = await adminFetch(`${API_BASE_URL}/v1/admin/seo/product/${id}`);
            if (seoRes.ok) {
              const seoBody = await seoRes.json();
              const seoList = seoBody.data ?? seoBody;
              if (Array.isArray(seoList)) {
                const sEn = seoList.find((s: any) => s.locale === "en");
                const sAr = seoList.find((s: any) => s.locale === "ar");
                if (sEn) {
                  setSeoEn({
                    metaTitle: sEn.metaTitle || "",
                    metaDescription: sEn.metaDescription || "",
                    canonicalUrl: sEn.canonicalUrl || "",
                    ogTitle: sEn.ogTitle || "",
                    ogDescription: sEn.ogDescription || "",
                    ogImageId: sEn.ogImageId || "",
                    robots: sEn.robots || "index, follow",
                    schemaJson:
                      typeof sEn.schemaJson === "object" && sEn.schemaJson
                        ? JSON.stringify(sEn.schemaJson, null, 2)
                        : sEn.schemaJson || "",
                    focusKeyword: sEn.focusKeyword || "",
                  });
                }
                if (sAr) {
                  setSeoAr({
                    metaTitle: sAr.metaTitle || "",
                    metaDescription: sAr.metaDescription || "",
                    canonicalUrl: sAr.canonicalUrl || "",
                    ogTitle: sAr.ogTitle || "",
                    ogDescription: sAr.ogDescription || "",
                    ogImageId: sAr.ogImageId || "",
                    robots: sAr.robots || "index, follow",
                    schemaJson:
                      typeof sAr.schemaJson === "object" && sAr.schemaJson
                        ? JSON.stringify(sAr.schemaJson, null, 2)
                        : sAr.schemaJson || "",
                    focusKeyword: sAr.focusKeyword || "",
                  });
                }
              }
            }
          } catch (seoErr) {
            console.error("Failed to load SEO metadata:", seoErr);
          }
        }
      } catch (err) {
        console.error("Error fetching product", err);
      }
    };

    fetchProduct();
  }, [id, isNew]);

  const uploadMediaFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await adminFetch(`${API_BASE_URL}/v1/admin/media/upload`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const body = await res.json();
      const data = body.data ?? body;
      if (data.isDiagnosticError) {
        alert(`Server Diagnostic Error: ${data.message}`);
        return null;
      }
      return data.publicUrl || data.url || null;
    }
    return null;
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remainingSlots = 12 - imageUrls.length;
    if (remainingSlots <= 0) {
      alert(locale === "ar" ? "الحد الأقصى 12 صورة للمنتج." : "Maximum of 12 product images allowed.");
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const url = await uploadMediaFile(file);
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        setImageUrls((prev) => [...prev, ...uploadedUrls].slice(0, 12));
      }
    } catch {
      alert(t.productSaveFailed || "Error uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const handleDatasheetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDatasheet(true);
    try {
      const url = await uploadMediaFile(file);
      if (url) {
        setDatasheetUrl(url);
      } else {
        alert(locale === "ar" ? "فشل رفع ملف المواصفات" : "Failed to upload datasheet PDF");
      }
    } finally {
      setUploadingDatasheet(false);
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= imageUrls.length) return;
    const copy = [...imageUrls];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setImageUrls(copy);
  };

  const setPrimaryImage = (index: number) => {
    if (index === 0) return;
    const copy = [...imageUrls];
    const [selected] = copy.splice(index, 1);
    copy.unshift(selected);
    setImageUrls(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || uploadingDatasheet) {
      alert("Please wait for the file upload to finish before saving.");
      return;
    }
    if (imageUrls.length === 0) {
      alert("At least 1 product image is required.");
      setActiveTab("media");
      return;
    }
    setLoading(true);

    let finalBrandId = brandId;
    if (brandId === "new" && newBrandName.trim()) {
      try {
        const brandSlug =
          newBrandName
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || `brand-${Date.now()}`;

        const brandRes = await adminFetch(`${API_BASE_URL}/v1/admin/brands`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: brandSlug,
            translations: [
              { locale: "en", name: newBrandName.trim(), description: "" },
              { locale: "ar", name: newBrandName.trim(), description: "" },
            ],
          }),
        });
        if (brandRes.ok) {
          const brandBody = await brandRes.json();
          const createdBrand = brandBody.data ?? brandBody;
          finalBrandId = createdBrand.id;
        } else {
          alert("Failed to auto-create brand. Saving product without brand.");
          finalBrandId = "";
        }
      } catch (err) {
        console.error("Error creating brand", err);
        finalBrandId = "";
      }
    }

    const normalizedImageUrls = imageUrls.map((url) => {
      if (url && url.startsWith(API_BASE_URL)) {
        return url.replace(API_BASE_URL, "");
      }
      return url;
    });

    const payload = {
      slug,
      sku: sku.trim() || undefined,
      price,
      salePrice: salePrice || undefined,
      stockQuantity: Number(stockQuantity) >= 0 ? Number(stockQuantity) : 0,
      status,
      categorySlug: category,
      brandId: finalBrandId || "",
      imageUrls: normalizedImageUrls,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isFreeDelivery,
      translations: {
        en: {
          name: nameEn,
          description: descEn,
        },
        ar: {
          name: nameAr,
          description: descAr,
        },
      },
      specifications: {
        en: specsEn.filter((s) => s.key.trim() !== ""),
        ar: specsAr.filter((s) => s.key.trim() !== ""),
        meta: {
          warrantyEn: warrantyEn.trim() || undefined,
          warrantyAr: warrantyAr.trim() || undefined,
          datasheetUrl: datasheetUrl.trim() || undefined,
        },
      },
    };

    try {
      const url = isNew
        ? `${API_BASE_URL}/v1/admin/products`
        : `${API_BASE_URL}/v1/admin/products/${id}`;
      const method = isNew ? "POST" : "PATCH";

      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        let productId = id;
        if (isNew) {
          const resBody = await res.json();
          const savedProduct = resBody.data ?? resBody;
          productId = savedProduct.id;
        }

        // Save SEO (English)
        if (
          seoEn.metaTitle ||
          seoEn.metaDescription ||
          seoEn.focusKeyword ||
          seoEn.canonicalUrl ||
          seoEn.ogTitle ||
          seoEn.ogDescription ||
          seoEn.robots ||
          seoEn.schemaJson
        ) {
          let parsedSchema = undefined;
          if (seoEn.schemaJson) {
            try {
              parsedSchema = JSON.parse(seoEn.schemaJson);
            } catch (e) {
              console.error("Invalid JSON-LD schema (English):", e);
            }
          }
          await adminFetch(`${API_BASE_URL}/v1/admin/seo/product/${productId}/en`, {
            method: "PUT",
            body: JSON.stringify({
              metaTitle: seoEn.metaTitle || undefined,
              metaDescription: seoEn.metaDescription || undefined,
              canonicalUrl: seoEn.canonicalUrl || undefined,
              ogTitle: seoEn.ogTitle || undefined,
              ogDescription: seoEn.ogDescription || undefined,
              ogImageId: seoEn.ogImageId || undefined,
              robots: seoEn.robots || "index, follow",
              schemaJson: parsedSchema,
              focusKeyword: seoEn.focusKeyword || undefined,
            }),
          });
        }

        // Save SEO (Arabic)
        if (
          seoAr.metaTitle ||
          seoAr.metaDescription ||
          seoAr.focusKeyword ||
          seoAr.canonicalUrl ||
          seoAr.ogTitle ||
          seoAr.ogDescription ||
          seoAr.robots ||
          seoAr.schemaJson
        ) {
          let parsedSchema = undefined;
          if (seoAr.schemaJson) {
            try {
              parsedSchema = JSON.parse(seoAr.schemaJson);
            } catch (e) {
              console.error("Invalid JSON-LD schema (Arabic):", e);
            }
          }
          await adminFetch(`${API_BASE_URL}/v1/admin/seo/product/${productId}/ar`, {
            method: "PUT",
            body: JSON.stringify({
              metaTitle: seoAr.metaTitle || undefined,
              metaDescription: seoAr.metaDescription || undefined,
              canonicalUrl: seoAr.canonicalUrl || undefined,
              ogTitle: seoAr.ogTitle || undefined,
              ogDescription: seoAr.ogDescription || undefined,
              ogImageId: seoAr.ogImageId || undefined,
              robots: seoAr.robots || "index, follow",
              schemaJson: parsedSchema,
              focusKeyword: seoAr.focusKeyword || undefined,
            }),
          });
        }

        router.push("/products");
      } else {
        const errBody = await res.json().catch(() => null);
        const errMsg = errBody?.error?.message || errBody?.message || res.statusText;
        alert(`${t.productSaveFailed || "Failed to save product."} (${res.status}: ${errMsg})`);
      }
    } catch {
      alert(t.errorConnect || "Error contacting NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-5xl" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <div className="flex items-center gap-3">
          <Link href="/products" className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">
              {locale === "ar" ? "arrow_forward" : "arrow_back"}
            </span>
          </Link>
          <div>
            <h2 className="text-2xl font-bold font-headline text-on-surface">
              {isNew ? t.addProduct : t.productEditorTitle}
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">{t.productEditorSubtitle}</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-lg text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-all cursor-pointer shadow-sm"
        >
          {loading ? t.savingProduct : t.saveProductBtn}
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-outline-variant gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("general")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeTab === "general"
              ? "text-primary border-b-2 border-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t.generalTab || "General & Inventory"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("content")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeTab === "content"
              ? "text-primary border-b-2 border-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t.contentLanguagesTab || "Content & Tech Specs"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("media")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === "media"
              ? "text-primary border-b-2 border-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t.mediaTab || "Media Gallery"}
          <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-secondary border border-outline-variant">
            {imageUrls.length}/12
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("seo")}
          className={`pb-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeTab === "seo"
              ? "text-primary border-b-2 border-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t.seoMetaTab || "SEO & Focus Keywords"}
        </button>
      </div>

      {/* General Tab */}
      {activeTab === "general" && (
        <div className="border border-outline-variant p-6 rounded-2xl bg-white shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {t.colSlug || "Product Slug"} *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. biometric-turnstile"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "كود المنتج (SKU)" : "Product SKU / Model Code"}
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. BP-AC-402"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {t.statusLabel || "Publishing Status"}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="draft">{t.draftOpt || "Draft"}</option>
                <option value="published">{t.publishedOpt || "Published"}</option>
                <option value="archived">{t.archivedOpt || "Archived"}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {t.colCategory || "Category"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                {categories.length > 0 ? (
                  categories.map((cat: any) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.translations?.find((tran: any) => tran.locale === locale)?.name || cat.slug}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="access-control">Access Control (التحكم بالدخول)</option>
                    <option value="gates">Security Gates (البوابات الأمنية)</option>
                    <option value="cctv">CCTV Systems (أنظمة المراقبة)</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "الشركة المصنعة / الماركة" : "Brand"}
              </label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">{locale === "ar" ? "بدون ماركة" : "No Brand"}</option>
                {brands.map((b: any) => {
                  const bName = b.translations?.find((tr: any) => tr.locale === locale)?.name || b.slug;
                  return (
                    <option key={b.id} value={b.id}>
                      {bName}
                    </option>
                  );
                })}
                <option value="new">{locale === "ar" ? "+ إضافة ماركة جديدة..." : "+ Add New Brand..."}</option>
              </select>

              {brandId === "new" && (
                <div className="mt-3">
                  <input
                    type="text"
                    required
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder={locale === "ar" ? "أدخل اسم الماركة الجديدة" : "Enter new brand name"}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "الكمية المتوفرة بالمخزون" : "Stock Quantity"}
              </label>
              <input
                type="number"
                min={0}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {t.colPrice || "Price"} ({t.currency || "EGP"})
              </label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "سعر الخصم" : "Sale Price"} ({t.currency || "EGP"})
              </label>
              <input
                type="number"
                value={salePrice || ""}
                onChange={(e) => setSalePrice(e.target.value ? Number(e.target.value) : undefined)}
                placeholder={locale === "ar" ? "لا يوجد خصم" : "No Discount"}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Warranty & Datasheet Section */}
          <div className="pt-6 border-t border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "الضمان (إنجليزي)" : "Warranty Info (EN)"}
              </label>
              <input
                type="text"
                value={warrantyEn}
                onChange={(e) => setWarrantyEn(e.target.value)}
                placeholder="e.g. 2 Years Official Warranty"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "الضمان (عربي)" : "Warranty Info (AR)"}
              </label>
              <input
                type="text"
                value={warrantyAr}
                onChange={(e) => setWarrantyAr(e.target.value)}
                placeholder="مثال: ضمان رسمي لمدة عامين"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                {locale === "ar" ? "ملف المواصفات الفنية (Datasheet PDF)" : "Technical Datasheet (PDF / URL)"}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={datasheetUrl}
                  onChange={(e) => setDatasheetUrl(e.target.value)}
                  placeholder="/uploads/datasheet.pdf"
                  className="flex-1 bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                  dir="ltr"
                />
                <input
                  ref={datasheetInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleDatasheetUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => datasheetInputRef.current?.click()}
                  disabled={uploadingDatasheet}
                  className="px-3 py-2 rounded-lg bg-secondary border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary transition-colors cursor-pointer"
                >
                  {uploadingDatasheet ? "..." : locale === "ar" ? "رفع" : "Upload"}
                </button>
              </div>
            </div>
          </div>

          {/* Product Merchandising Flags */}
          <div className="pt-6 border-t border-outline-variant">
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
              {locale === "ar" ? "شارات العرض والتسويق" : "Storefront Placement & Badges"}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-outline-variant bg-secondary cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-xs font-semibold text-on-surface">
                  {locale === "ar" ? "منتج مميز (Featured)" : "Featured Product"}
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-outline-variant bg-secondary cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-xs font-semibold text-on-surface">
                  {locale === "ar" ? "وصل حديثاً (New Arrival)" : "New Arrival"}
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-outline-variant bg-secondary cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-xs font-semibold text-on-surface">
                  {locale === "ar" ? "الأكثر مبيعاً (Best Seller)" : "Best Seller"}
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-outline-variant bg-secondary cursor-pointer hover:border-primary/40 transition-colors">
                <input
                  type="checkbox"
                  checked={isFreeDelivery}
                  onChange={(e) => setIsFreeDelivery(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-xs font-semibold text-on-surface">
                  {locale === "ar" ? "شحن مجاني (Free Delivery)" : "Free Delivery"}
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Content Tab (Translations & Specs) */}
      {activeTab === "content" && (
        <div className="border border-outline-variant p-6 rounded-2xl bg-white shadow-sm space-y-6">
          <div className="flex border border-outline-variant rounded-lg bg-secondary p-1 w-fit">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                langTab === "en" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.englishFieldsTab || "English Content"}
            </button>
            <button
              type="button"
              onClick={() => setLangTab("ar")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                langTab === "ar" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.arabicFieldsTab || "المحتوى العربي (Arabic)"}
            </button>
          </div>

          {langTab === "en" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                  {t.productNameEnLabel || "Product Name (EN)"}
                </label>
                <input
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                  {t.descriptionEnLabel || "Description (EN)"}
                </label>
                <textarea
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  rows={5}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              {/* Technical Specifications (English) */}
              <div className="pt-6 border-t border-outline-variant">
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    {t.techSpecsEnLabel || "Technical Specifications (EN)"}
                  </label>
                  <button
                    type="button"
                    onClick={addSpecEn}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/5 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">add</span>
                    {t.addSpecBtn || "+ Add Spec"}
                  </button>
                </div>
                {specsEn.length === 0 ? (
                  <p className="text-xs text-on-surface-variant italic py-2">
                    {t.noSpecsAdded || "No specifications added yet."}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {specsEn.map((spec, index) => (
                      <div key={index} className="flex gap-3 items-center">
                        <input
                          type="text"
                          value={spec.key}
                          onChange={(e) => handleSpecEnChange(index, "key", e.target.value)}
                          placeholder={t.specKeyPlaceholder || "e.g. Power Supply"}
                          className="flex-1 bg-secondary border border-outline-variant rounded-lg px-4 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => handleSpecEnChange(index, "value", e.target.value)}
                          placeholder={t.specValuePlaceholder || "e.g. AC 220V / 50Hz"}
                          className="flex-1 bg-secondary border border-outline-variant rounded-lg px-4 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecEn(index)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-red-500/30 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4" dir="rtl">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 text-right">
                  {t.productNameArLabel || "اسم المنتج (العربية)"}
                </label>
                <input
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 text-right">
                  {t.descriptionArLabel || "وصف المنتج (العربية)"}
                </label>
                <textarea
                  value={descAr}
                  onChange={(e) => setDescAr(e.target.value)}
                  rows={5}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                />
              </div>

              {/* Technical Specifications (Arabic) */}
              <div className="pt-6 border-t border-outline-variant" dir="rtl">
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider text-right">
                    {t.techSpecsArLabel || "المواصفات الفنية (العربية)"}
                  </label>
                  <button
                    type="button"
                    onClick={addSpecAr}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/5 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">add</span>
                    {t.addSpecBtn || "+ إضافة مواصفات"}
                  </button>
                </div>
                {specsAr.length === 0 ? (
                  <p className="text-xs text-on-surface-variant italic py-2 text-right">
                    {t.noSpecsAdded || "لم يتم إضافة مواصفات بعد."}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {specsAr.map((spec, index) => (
                      <div key={index} className="flex gap-3 items-center">
                        <input
                          type="text"
                          value={spec.key}
                          onChange={(e) => handleSpecArChange(index, "key", e.target.value)}
                          placeholder={t.specKeyPlaceholder || "مثال: جهد التشغيل"}
                          className="flex-1 bg-secondary border border-outline-variant rounded-lg px-4 py-2 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => handleSpecArChange(index, "value", e.target.value)}
                          placeholder={t.specValuePlaceholder || "مثال: 220 فولت"}
                          className="flex-1 bg-secondary border border-outline-variant rounded-lg px-4 py-2 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecAr(index)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-red-500/30 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Media Tab */}
      {activeTab === "media" && (
        <div className="border border-outline-variant p-6 rounded-2xl bg-white shadow-sm space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-on-surface">
                {locale === "ar" ? "معرض صور المنتج (حتى 12 صورة)" : "Product Image Gallery (Up to 12 Images)"}
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                {locale === "ar"
                  ? "الصورة الأولى هي الصورة الرئيسية للمنتج. يمكنك إعادة ترتيب الصور أو تعيين أي صورة كصورة رئيسية."
                  : "The first image is used as the primary product thumbnail. You can reorder images or set any image as primary."}
              </p>
            </div>
            <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
              {imageUrls.length} / 12
            </span>
          </div>

          {imageUrls.length < 12 && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingMedia(true);
              }}
              onDragLeave={() => setIsDraggingMedia(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingMedia(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => imageInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                isDraggingMedia
                  ? "border-primary bg-primary/5"
                  : "border-outline-variant bg-secondary hover:border-primary/50"
              }`}
            >
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
                disabled={uploading}
              />
              <span className="material-symbols-outlined text-3xl text-primary mb-2">cloud_upload</span>
              <p className="text-xs font-bold text-on-surface">
                {uploading
                  ? locale === "ar"
                    ? "جاري رفع الصور..."
                    : "Uploading images..."
                  : locale === "ar"
                  ? "اسحب وأفلت صور المنتج هنا أو اضغط لاختيار ملفات"
                  : "Drag & drop product images here, or click to browse files"}
              </p>
              <p className="text-[11px] text-on-surface-variant mt-1">
                JPG, PNG, WEBP — Max 10MB per image
              </p>
            </div>
          )}

          {imageUrls.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imageUrls.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className={`relative group rounded-xl border bg-secondary overflow-hidden flex flex-col justify-between p-3 transition-all ${
                    index === 0 ? "border-primary ring-2 ring-primary/20" : "border-outline-variant"
                  }`}
                >
                  <div className="aspect-square flex items-center justify-center bg-white rounded-lg p-2 overflow-hidden">
                    <img
                      src={resolveMediaUrl(url)}
                      alt={`Product Preview ${index + 1}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1 mt-2 pt-2 border-t border-outline-variant">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveImage(index, -1)}
                        className="w-7 h-7 rounded-md border border-outline-variant bg-white text-on-surface hover:border-primary disabled:opacity-30 flex items-center justify-center cursor-pointer"
                        title="Move Left"
                      >
                        <span className="material-symbols-outlined text-sm">chevron_left</span>
                      </button>
                      <button
                        type="button"
                        disabled={index === imageUrls.length - 1}
                        onClick={() => moveImage(index, 1)}
                        className="w-7 h-7 rounded-md border border-outline-variant bg-white text-on-surface hover:border-primary disabled:opacity-30 flex items-center justify-center cursor-pointer"
                        title="Move Right"
                      >
                        <span className="material-symbols-outlined text-sm">chevron_right</span>
                      </button>
                    </div>

                    {index !== 0 ? (
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold bg-white border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
                      >
                        {locale === "ar" ? "تعيين رئيسية" : "Set Primary"}
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-bold rounded-md">
                        {locale === "ar" ? "الرئيسية" : "Primary"}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== index))}
                      className="w-7 h-7 rounded-md bg-red-50 text-red-600 border border-red-200 flex items-center justify-center hover:bg-red-100 transition-colors cursor-pointer"
                      title="Remove Image"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 border border-dashed border-red-300 rounded-xl bg-red-50 text-center flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-red-600 text-3xl">imagesmode</span>
              <p className="text-red-700 font-semibold text-sm">No images uploaded</p>
              <p className="text-xs text-red-600">You must add at least one image to publish this product.</p>
            </div>
          )}
        </div>
      )}

      {/* SEO Tab */}
      {activeTab === "seo" && (
        <div className="border border-outline-variant p-6 rounded-2xl bg-white shadow-sm space-y-6">
          <div className="flex border border-outline-variant rounded-lg bg-secondary p-1 w-fit">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                langTab === "en" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.englishSeoTab || "English SEO"}
            </button>
            <button
              type="button"
              onClick={() => setLangTab("ar")}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                langTab === "ar" ? "bg-primary text-white" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.arabicSeoTab || "سيو بالعربية (Arabic SEO)"}
            </button>
          </div>

          <div>
            <h3 className="font-headline font-bold text-sm text-on-surface">
              {t.seoMetaFieldsTitle || "SEO Metadata"} ({langTab.toUpperCase()})
            </h3>
            <p className="text-[11px] text-on-surface-variant mt-1">
              {t.seoMetaFieldsSubtitle ||
                "Tailor the metadata and focus keywords used by search engines and social cards when crawling this product page."}
            </p>
          </div>

          {langTab === "en" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.metaTitleLabel || "Meta Title"} (EN)
                </label>
                <input
                  type="text"
                  placeholder={t.metaTitleHelp || "Defaults to product name"}
                  value={seoEn.metaTitle || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, metaTitle: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.metaDescriptionLabel || "Meta Description"} (EN)
                </label>
                <textarea
                  placeholder={
                    t.metaDescriptionHelp || "Provide a detailed meta summary for search results snippets..."
                  }
                  value={seoEn.metaDescription || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, metaDescription: e.target.value })}
                  rows={3}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none resize-y"
                />
              </div>

              <div className="col-span-2">
                <FocusKeywordsInput
                  label={t.focusKeywordLabel || "Focus Keywords (EN)"}
                  value={seoEn.focusKeyword || ""}
                  onChange={(joined) => setSeoEn({ ...seoEn, focusKeyword: joined })}
                  placeholder="Type a keyword (e.g. automatic barrier) and press Enter..."
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.canonicalUrlLabel || "Canonical URL"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://blackpointsec.com/en/products/biometric-turnstile"
                  value={seoEn.canonicalUrl || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, canonicalUrl: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.robotsPolicyLabel || "Robots Policy"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. index, follow"
                  value={seoEn.robots || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, robots: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.ogTitleLabel || "OG / OpenGraph Title"}
                </label>
                <input
                  type="text"
                  placeholder="Title for social platforms"
                  value={seoEn.ogTitle || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, ogTitle: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.ogDescriptionLabel || "OG / OpenGraph Description"}
                </label>
                <input
                  type="text"
                  placeholder="Short description for social previews"
                  value={seoEn.ogDescription || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, ogDescription: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.customSchemaLabel || "Custom JSON-LD Schema"} (JSON String)
                </label>
                <textarea
                  placeholder='e.g. { "@context": "https://schema.org", "@type": "Product", "name": "..." }'
                  value={seoEn.schemaJson || ""}
                  onChange={(e) => setSeoEn({ ...seoEn, schemaJson: e.target.value })}
                  rows={4}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                  dir="ltr"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs" dir="rtl">
              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.metaTitleLabel || "عنوان الميتا (العربية)"}
                </label>
                <input
                  type="text"
                  placeholder={t.metaTitleHelp || "الافتراضي هو اسم المنتج"}
                  value={seoAr.metaTitle || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, metaTitle: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.metaDescriptionLabel || "وصف الميتا (العربية)"}
                </label>
                <textarea
                  placeholder={t.metaDescriptionHelp || "الافتراضي هو نبذة من وصف المنتج"}
                  value={seoAr.metaDescription || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, metaDescription: e.target.value })}
                  rows={3}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right resize-y"
                />
              </div>

              <div className="col-span-2">
                <FocusKeywordsInput
                  label={t.focusKeywordLabel || "الكلمات المفتاحية المستهدفة (العربية)"}
                  value={seoAr.focusKeyword || ""}
                  onChange={(joined) => setSeoAr({ ...seoAr, focusKeyword: joined })}
                  placeholder="اكتب الكلمة المفتاحية واضغط Enter..."
                  dir="rtl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.canonicalUrlLabel || "Canonical URL (رابط الكانونيكال)"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. https://blackpointsec.com/ar/products/biometric-turnstile"
                  value={seoAr.canonicalUrl || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, canonicalUrl: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.robotsPolicyLabel || "سياسة الروبوتات"}
                </label>
                <input
                  type="text"
                  placeholder="مثال: index, follow"
                  value={seoAr.robots || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, robots: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.ogTitleLabel || "عنوان OG / OpenGraph (العربية)"}
                </label>
                <input
                  type="text"
                  placeholder="عنوان منصات التواصل الاجتماعي"
                  value={seoAr.ogTitle || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, ogTitle: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.ogDescriptionLabel || "وصف OG / OpenGraph (العربية)"}
                </label>
                <input
                  type="text"
                  placeholder="وصف مختصر لمعاينات التواصل الاجتماعي"
                  value={seoAr.ogDescription || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, ogDescription: e.target.value })}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1 text-right">
                  {t.customSchemaLabel || "JSON-LD مخصص (سلسلة JSON)"}
                </label>
                <textarea
                  placeholder='مثال: { "@context": "https://schema.org", "@type": "Product", "name": "..." }'
                  value={seoAr.schemaJson || ""}
                  onChange={(e) => setSeoAr({ ...seoAr, schemaJson: e.target.value })}
                  rows={4}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                  dir="ltr"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
