"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface CategoryTranslation {
  name: string;
  description: string;
}

interface Category {
  id: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  status: "draft" | "published" | "archived";
  translations: CategoryTranslation[] | any; // Array in API, we map it
  children?: Category[];
}

export default function CategoriesManager() {
  const { locale, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form States
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [status, setStatus] = useState<"draft" | "published" | "archived">("published");
  const [nameEn, setNameEn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descAr, setDescAr] = useState("");

  const [formLang, setFormLang] = useState<"en" | "ar">("en");
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const [treeRes, flatRes] = await Promise.all([
        adminFetch("http://localhost:5000/v1/admin/categories/tree"),
        adminFetch("http://localhost:5000/v1/admin/categories")
      ]);

      if (treeRes.ok && flatRes.ok) {
        const treeBody = await treeRes.json();
        const flatBody = await flatRes.json();
        setCategories(treeBody.data ?? treeBody);
        setFlatCategories(flatBody.data ?? flatBody);
      } else {
        setError(t.failedLoadingCategories || "Failed loading categories from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSelect = (cat: any) => {
    setSelectedId(cat.id);
    setSlug(cat.slug);
    setParentId(cat.parentId || "");
    setSortOrder(cat.sortOrder);
    setStatus(cat.status || "published");

    const tEn = cat.translations?.find((t: any) => t.locale === "en");
    const tAr = cat.translations?.find((t: any) => t.locale === "ar");

    setNameEn(tEn?.name || "");
    setDescEn(tEn?.description || "");
    setNameAr(tAr?.name || "");
    setDescAr(tAr?.description || "");
  };

  const handleReset = () => {
    setSelectedId(null);
    setSlug("");
    setParentId("");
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
      slug,
      parentId: parentId || null,
      sortOrder,
      status,
      translations: [
        { locale: "en", name: nameEn, description: descEn },
        { locale: "ar", name: nameAr, description: descAr }
      ]
    };

    try {
      const url = selectedId
        ? `http://localhost:5000/v1/admin/categories/${selectedId}`
        : "http://localhost:5000/v1/admin/categories";
      const method = selectedId ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        handleReset();
        fetchCategories();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to save category.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, force = false) => {
    setDeletingId(id);
    try {
      const url = `http://localhost:5000/v1/admin/categories/${id}${force ? "?force=true" : ""}`;
      const res = await adminFetch(url, {
        method: "DELETE",
      });

      if (res.ok) {
        handleReset();
        fetchCategories();
      } else {
        const errData = await res.json().catch(() => ({}));
        if (errData.error === "HAS_PRODUCTS") {
          const confirmForce = window.confirm(
            locale === "ar"
              ? `تحذير: هذه الفئة مرتبطة بـ ${errData.count} من المنتجات (بما في ذلك الفئات الفرعية). حذفها سيؤدي لحذف كافة هذه المنتجات أيضاً!\n\nهل تريد تأكيد الحذف النهائي للفئة وجميع منتجاتها؟`
              : `Warning: This category is associated with ${errData.count} products (including child categories). Deleting it will also delete all associated products.\n\nDo you want to force-delete this category and all its products?`
          );
          if (confirmForce) {
            handleDelete(id, true);
          }
        } else {
          alert(errData.message || (locale === "ar" ? "فشل حذف الفئة." : "Failed to delete category."));
        }
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting NestJS API.");
    } finally {
      setDeletingId(null);
    }
  };

  // Helper to render tree nodes recursively
  const renderCategoryNode = (cat: Category, depth = 0) => {
    const tEn = cat.translations?.find((t: any) => t.locale === "en")?.name || cat.slug;
    const tAr = cat.translations?.find((t: any) => t.locale === "ar")?.name || cat.slug;
    
    return (
      <div key={cat.id} className="space-y-1">
        <div 
          onClick={() => handleSelect(cat)}
          style={{ 
            paddingLeft: locale === "ar" ? "12px" : `${depth * 20 + 12}px`, 
            paddingRight: locale === "ar" ? `${depth * 20 + 12}px` : "12px" 
          }}
          className={`flex justify-between items-center py-2.5 rounded-lg text-xs cursor-pointer border transition-colors ${
            selectedId === cat.id 
              ? "bg-primary/10 border-primary/30 text-primary font-semibold" 
              : "hover:bg-surface-container-high/30 border-transparent text-on-surface"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
              {cat.children && cat.children.length > 0 ? "folder_open" : "label"}
            </span>
            <span>{tEn} <span className="text-[10px] text-on-surface-variant font-light">({tAr})</span></span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-on-surface-variant font-mono">{cat.slug}</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase ${
              cat.status === "published" ? "bg-green-400/10 text-green-400" : "bg-yellow-400/10 text-yellow-400"
            }`}>
              {cat.status === "published" ? t.publishedOpt : cat.status === "draft" ? t.draftOpt : t.archivedOpt}
            </span>
            {deletingId === cat.id ? (
              <span className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(cat.id);
                    setDeletingId(null);
                  }}
                  className="text-red-500 hover:text-red-600 font-bold hover:underline cursor-pointer"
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
                  setDeletingId(cat.id);
                }}
                className="text-red-400 hover:text-red-500 font-bold hover:underline cursor-pointer"
              >
                {t.actionDelete}
              </button>
            )}
          </div>
        </div>
        {cat.children && cat.children.map(child => renderCategoryNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-headline text-on-surface">{t.categoriesTree}</h2>
        <p className="text-xs text-on-surface-variant font-light mt-1">
          {t.categoriesSubtitle}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading && categories.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingCategories}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Categories List (Left) */}
          <div className="lg:col-span-3 border border-outline-variant p-4 rounded-2xl bg-surface-container-high/20 space-y-2 max-h-[600px] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">{t.categoriesHierarchy}</span>
              <button 
                onClick={handleReset}
                className="px-2.5 py-1 text-[10px] font-bold bg-primary text-on-primary rounded-md hover:bg-primary/95 transition-all cursor-pointer"
              >
                {t.addNewCategoryBtn}
              </button>
            </div>
            
            {categories.length === 0 ? (
              <p className="text-center py-12 text-xs text-on-surface-variant font-light">{t.noCategories}</p>
            ) : (
              categories.map(cat => renderCategoryNode(cat, 0))
            )}
          </div>

          {/* Categories Form (Right) */}
          <form onSubmit={handleSave} className="lg:col-span-2 border border-outline-variant p-6 rounded-2xl bg-surface-container-high/40 glass-effect h-fit space-y-4 text-xs">
            <h3 className="text-sm font-bold font-headline text-on-surface border-b border-outline-variant pb-2">
              {selectedId ? t.editCategoryDetails : t.createNewCategory}
            </h3>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.slugLabel}</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. access-control"
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.parentCategory}</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">{t.noneTopLevel}</option>
                {flatCategories
                  .filter(c => c.id !== selectedId) // Prevent circular parenting
                  .map(c => {
                    const name = c.translations?.find((t: any) => t.locale === locale)?.name || c.slug;
                    return (
                      <option key={c.id} value={c.id}>
                        {name} ({c.slug})
                      </option>
                    );
                  })}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.sortOrder}</label>
                <input
                  type="number"
                  required
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.statusLabel}</label>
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

            {/* Translation tabs selector */}
            <div className="border-t border-outline-variant pt-3">
              <div className="flex border border-outline-variant rounded-lg bg-secondary p-1 w-fit mb-3">
                <button
                  type="button"
                  onClick={() => setFormLang("en")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    formLang === "en" ? "bg-primary text-on-primary" : "text-on-surface-variant"
                  }`}
                >
                  {t.englishTab || "EN"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormLang("ar")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    formLang === "ar" ? "bg-primary text-on-primary" : "text-on-surface-variant"
                  }`}
                >
                  {t.arabicTab || "AR"}
                </button>
              </div>

              {formLang === "en" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.categoryNameEn}</label>
                    <input
                      type="text"
                      required
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      placeholder="e.g. CCTV Access Control"
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t.descriptionEn}</label>
                    <textarea
                      value={descEn}
                      onChange={(e) => setDescEn(e.target.value)}
                      rows={3}
                      placeholder="Category description details..."
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3" dir="rtl">
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1 text-right">{t.categoryNameAr}</label>
                    <input
                      type="text"
                      required
                      value={nameAr}
                      onChange={(e) => setNameAr(e.target.value)}
                      placeholder="مثال: التحكم بالدخول"
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right font-headline"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1 text-right">{t.descriptionAr}</label>
                    <textarea
                      value={descAr}
                      onChange={(e) => setDescAr(e.target.value)}
                      rows={3}
                      placeholder="تفاصيل الفئة..."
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
                className="flex-1 py-2.5 rounded-lg text-xs font-bold text-on-primary bg-primary hover:bg-primary/95 transition-all shadow-md cursor-pointer"
              >
                {saving ? t.saving : selectedId ? t.updateCategoryBtn : t.createCategoryBtn}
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
