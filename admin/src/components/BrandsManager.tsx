"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, API_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import ImageUploadField, { resolveAdminImagePreview } from "./ImageUploadField";

interface BrandTranslation {
  locale: string;
  name: string;
  description: string;
}

interface Brand {
  id: string;
  slug: string;
  logoId?: string | null;
  logoUrl?: string | null;
  rawLogoUrl?: string | null;
  productCount?: number;
  sortOrder: number;
  status: "draft" | "published" | "archived";
  translations: BrandTranslation[];
}

export default function BrandsManager() {
  const { locale, t } = useLanguage();
  const isAr = locale === "ar";
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form States
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    "published"
  );
  const [nameEn, setNameEn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descAr, setDescAr] = useState("");

  const [formLang, setFormLang] = useState<"en" | "ar">("en");
  const [saving, setSaving] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/brands`);
      if (res.ok) {
        const body = await res.json();
        setBrands(body.data ?? body);
      } else {
        setError("Failed loading brands from NestJS.");
      }
    } catch {
      setError("Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleSelect = (brand: Brand) => {
    setSelectedId(brand.id);
    setSlug(brand.slug);
    setLogoUrl(brand.rawLogoUrl || brand.logoUrl || brand.logoId || "");
    setSortOrder(brand.sortOrder);
    setStatus(brand.status || "published");

    const tEn = brand.translations?.find((tr) => tr.locale === "en");
    const tAr = brand.translations?.find((tr) => tr.locale === "ar");

    setNameEn(tEn?.name || "");
    setDescEn(tEn?.description || "");
    setNameAr(tAr?.name || "");
    setDescAr(tAr?.description || "");
  };

  const handleReset = () => {
    setSelectedId(null);
    setSlug("");
    setLogoUrl("");
    setSortOrder(0);
    setStatus("published");
    setNameEn("");
    setDescEn("");
    setNameAr("");
    setDescAr("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      slug: slug.toLowerCase().replace(/[^a-z0-9-_]/g, "-"),
      logoUrl: logoUrl || null,
      sortOrder,
      status,
      translations: [
        { locale: "en", name: nameEn, description: descEn },
        { locale: "ar", name: nameAr, description: descAr },
      ],
    };

    try {
      const url = selectedId
        ? `${API_BASE_URL}/v1/admin/brands/${selectedId}`
        : `${API_BASE_URL}/v1/admin/brands`;
      const method = selectedId ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        handleReset();
        fetchBrands();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to save brand.");
      }
    } catch {
      alert("Error contacting NestJS API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, force = false) => {
    setDeletingId(id);
    try {
      const url = `${API_BASE_URL}/v1/admin/brands/${id}${
        force ? "?force=true" : ""
      }`;
      const res = await adminFetch(url, {
        method: "DELETE",
      });

      if (res.ok) {
        handleReset();
        fetchBrands();
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error === "HAS_PRODUCTS") {
          const confirmForce = window.confirm(
            isAr
              ? `تحذير: هذه الماركة مرتبطة بـ ${errData.count} من المنتجات. حذفها سيؤدي لحذف كافة هذه المنتجات أيضاً!\n\nهل تريد تأكيد الحذف النهائي للماركة وجميع منتجاتها؟`
              : `Warning: This brand is associated with ${errData.count} products. Deleting it will also delete all associated products.\n\nDo you want to force-delete this brand and all its products?`
          );
          if (confirmForce) {
            handleDelete(id, true);
          }
        } else {
          alert(
            errData.message ||
              (isAr ? "فشل حذف الماركة." : "Failed to delete brand.")
          );
        }
      }
    } catch {
      alert(isAr ? "خطأ في الاتصال بالخادم." : "Error contacting NestJS API.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div>
        <h2 className="text-2xl font-bold font-headline text-on-surface">
          {isAr ? "إدارة الماركات والشركاء" : "Brands & Partners Management"}
        </h2>
        <p className="text-xs text-on-surface-variant mt-1">
          {isAr
            ? "إدارة الماركات التجارية، رفع الشعارات الرسمية، والأوصاف ثنائية اللغة."
            : "Manage partner security brands, upload official brand logos, and edit bilingual profiles."}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium">
          {error}
        </div>
      )}

      {loading && brands.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant text-sm">
          {isAr ? "جاري تحميل الماركات..." : "Loading brands..."}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Brands List */}
          <div className="lg:col-span-3 border border-outline-variant p-5 rounded-2xl bg-white shadow-xs space-y-3 max-h-[680px] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {isAr ? "قائمة الماركات المسجلة" : "Registered Brands"} (
                {brands.length})
              </span>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 text-xs font-bold bg-primary text-white rounded-lg hover:bg-primary-hover transition-all cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                {isAr ? "ماركة جديدة" : "Add Brand"}
              </button>
            </div>

            {brands.length === 0 ? (
              <p className="text-center py-12 text-xs text-on-surface-variant">
                {isAr ? "لا توجد ماركات مضافة." : "No brands created yet."}
              </p>
            ) : (
              brands.map((brand) => {
                const tEn =
                  brand.translations?.find((tr) => tr.locale === "en")?.name ||
                  brand.slug;
                const tAr =
                  brand.translations?.find((tr) => tr.locale === "ar")?.name ||
                  brand.slug;
                const previewLogo = resolveAdminImagePreview(
                  brand.logoUrl || brand.rawLogoUrl
                );

                return (
                  <div
                    key={brand.id}
                    onClick={() => handleSelect(brand)}
                    className={`flex justify-between items-center px-4 py-3 rounded-xl text-xs cursor-pointer border transition-all ${
                      selectedId === brand.id
                        ? "bg-sky-50 border-primary text-primary font-semibold shadow-xs"
                        : "hover:bg-secondary border-outline-variant text-on-surface bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg border border-outline-variant bg-secondary flex items-center justify-center p-1.5 overflow-hidden shrink-0">
                        {previewLogo ? (
                          <img
                            src={previewLogo}
                            alt={tEn}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className="material-symbols-outlined text-lg text-on-surface-variant">
                            verified
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="font-bold text-on-surface block text-sm">
                          {tEn}{" "}
                          <span className="text-xs text-on-surface-variant font-normal">
                            ({tAr})
                          </span>
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-on-surface-variant font-mono">
                            /{brand.slug}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-on-surface-variant font-medium">
                            {brand.productCount ?? 0}{" "}
                            {isAr ? "منتج" : "products"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          brand.status === "published"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {brand.status === "published"
                          ? t.publishedOpt
                          : brand.status === "draft"
                            ? t.draftOpt
                            : t.archivedOpt}
                      </span>
                      {deletingId === brand.id ? (
                        <span className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(brand.id);
                              setDeletingId(null);
                            }}
                            className="text-red-600 hover:text-red-700 font-bold hover:underline cursor-pointer"
                          >
                            {t.confirm}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingId(null);
                            }}
                            className="text-on-surface-variant hover:text-on-surface font-semibold hover:underline cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingId(brand.id);
                          }}
                          className="text-red-600 hover:text-red-700 font-semibold hover:underline cursor-pointer"
                        >
                          {t.actionDelete}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Brand Form */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-2 border border-outline-variant p-6 rounded-2xl bg-white shadow-xs h-fit space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold font-headline text-on-surface border-b border-outline-variant pb-3">
              {selectedId
                ? isAr
                  ? "تعديل بيانات الماركة"
                  : "Edit Brand Details"
                : isAr
                  ? "إضافة ماركة جديدة"
                  : "Create New Brand"}
            </h3>

            {/* Brand Logo Upload */}
            <ImageUploadField
              label={isAr ? "شعار الماركة (Brand Logo)" : "Brand Logo"}
              value={logoUrl}
              onChange={(url) => setLogoUrl(url)}
              aspectClass="aspect-[3/1]"
              locale={locale}
              helperText={
                isAr
                  ? "يفضل شعار بخلفية شفافة PNG أو SVG أو WEBP"
                  : "Recommended: Transparent PNG, SVG, or WEBP logo"
              }
            />

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {t.slugLabel} *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. hikvision or zkteco"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                dir="ltr"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  {t.sortOrder}
                </label>
                <input
                  type="number"
                  required
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  {t.statusLabel}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="published">{t.publishedOpt}</option>
                  <option value="draft">{t.draftOpt}</option>
                  <option value="archived">{t.archivedOpt}</option>
                </select>
              </div>
            </div>

            <div className="border-t border-outline-variant pt-3">
              <div className="flex border border-outline-variant rounded-lg bg-secondary p-1 w-fit mb-3">
                <button
                  type="button"
                  onClick={() => setFormLang("en")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    formLang === "en"
                      ? "bg-primary text-white"
                      : "text-on-surface-variant"
                  }`}
                >
                  {t.englishTab || "EN"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormLang("ar")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    formLang === "ar"
                      ? "bg-primary text-white"
                      : "text-on-surface-variant"
                  }`}
                >
                  {t.arabicTab || "AR"}
                </button>
              </div>

              {formLang === "en" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                      Brand Name (EN) *
                    </label>
                    <input
                      type="text"
                      required
                      value={nameEn}
                      onChange={(e) => {
                        setNameEn(e.target.value);
                        if (!selectedId && !slug) {
                          setSlug(
                            e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-_]/g, "-")
                          );
                        }
                      }}
                      placeholder="e.g. Hikvision"
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                      {t.descriptionEn}
                    </label>
                    <textarea
                      value={descEn}
                      onChange={(e) => setDescEn(e.target.value)}
                      rows={3}
                      placeholder="Brand overview and security product lines..."
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3" dir="rtl">
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1 text-right">
                      اسم الماركة (AR) *
                    </label>
                    <input
                      type="text"
                      required
                      value={nameAr}
                      onChange={(e) => setNameAr(e.target.value)}
                      placeholder="مثال: هيك فيجن"
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right font-headline"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1 text-right">
                      {t.descriptionAr}
                    </label>
                    <textarea
                      value={descAr}
                      onChange={(e) => setDescAr(e.target.value)}
                      rows={3}
                      placeholder="نبذة عن الماركة ومنتجاتها الأمنية..."
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right font-headline"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold text-white bg-primary hover:bg-primary-hover transition-all shadow-xs cursor-pointer"
              >
                {saving
                  ? t.saving
                  : selectedId
                    ? isAr
                      ? "تحديث الماركة"
                      : "Update Brand"
                    : isAr
                      ? "إنشاء الماركة"
                      : "Create Brand"}
              </button>
              {selectedId && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-2.5 px-4 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface-variant hover:text-on-surface bg-secondary transition-all cursor-pointer"
                >
                  {t.cancel}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
