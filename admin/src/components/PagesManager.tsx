"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface PageTranslation {
  locale: string;
  title: string;
  excerpt?: string;
}

interface Page {
  id: string;
  slug: string;
  type: string;
  status: "draft" | "published" | "archived";
  createdAt: string;
  translations: PageTranslation[];
}

export default function PagesManager() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Create Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("custom");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/pages");
      if (res.ok) {
        const body = await res.json();
        setPages(body.data ?? body);
      } else {
        setError(t.failedLoadingPages || "Failed loading CMS pages.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !titleEn) {
      alert(locale === "ar" ? "الرابط البديل وعنوان الصفحة بالإنجليزية مطلوبان." : "Slug and English Title are required.");
      return;
    }
    setCreating(true);

    const payload = {
      slug: slug.toLowerCase().replace(/[^a-z0-9-_]/g, ""),
      type,
      status: "draft",
      translations: [
        { locale: "en", title: titleEn },
        ...(titleAr ? [{ locale: "ar", title: titleAr }] : []),
      ],
      blocks: [],
    };

    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/pages", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const createdPage = await res.json();
        const pageId = createdPage.data?.id || createdPage.id;
        router.push(`/pages/${pageId}`);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || (locale === "ar" ? "فشل في إنشاء الصفحة." : "Failed to create page."));
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting NestJS API.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t.confirmDeletePage || "Are you sure you want to delete this page and all its translations and content blocks?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/pages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchPages();
      } else {
        alert(locale === "ar" ? "فشل حذف الصفحة." : "Failed to delete page.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting NestJS API.");
    }
  };

  const getTitle = (page: Page) => {
    const currentTrans = page.translations?.find((t) => t.locale === locale);
    const enTrans = page.translations?.find((t) => t.locale === "en");
    const arTrans = page.translations?.find((t) => t.locale === "ar");
    return currentTrans?.title || enTrans?.title || arTrans?.title || "Untitled Page";
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface text-secondary-container">
            {t.customPagesCMS || "Custom Pages (CMS)"}
          </h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.pagesSubtitleCustom || "Build dynamic, blocks-driven storefront content and localized static pages (e.g. Terms, FAQs, About Us)."}
          </p>
        </div>
        <button
          onClick={() => {
            setSlug("");
            setTitleEn("");
            setTitleAr("");
            setType("custom");
            setShowCreateModal(true);
          }}
          className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          {t.addNewPageBtn || "Create New Page"}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingPages || "Loading CMS pages..."}
        </div>
      ) : pages.length === 0 ? (
        <div className="border border-outline-variant bg-surface-container-low/40 rounded-2xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3">description</span>
          <h3 className="text-sm font-semibold text-on-surface">
            {t.noPagesCreated || "No Pages Created"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
            {t.getStartedCreatingPage || "Get started by creating your first landing page, privacy policy, or informational content."}
          </p>
        </div>
      ) : (
        <div className="border border-outline-variant bg-surface-container-low/30 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high/40 text-[11px] font-bold text-on-surface-variant tracking-wider uppercase">
                <th className="px-6 py-4">{t.pageTitleCol || "Page Title"}</th>
                <th className="px-6 py-4">{t.pageSlugCol || "Slug / Path"}</th>
                <th className="px-6 py-4">{t.pageTypeCol || "Type"}</th>
                <th className="px-6 py-4">{t.pageStatusCol || "Status"}</th>
                <th className="px-6 py-4">{t.pageCreatedCol || "Created At"}</th>
                <th className={`px-6 py-4 ${locale === "ar" ? "text-left" : "text-right"}`}>{t.pageActionsCol || "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs">
              {pages.map((page) => (
                <tr key={page.id} className="hover:bg-surface-container-high/20 transition-colors">
                  <td className="px-6 py-4 font-semibold text-on-surface">
                    {getTitle(page)}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant font-mono text-left" dir="ltr">
                    /pages/{page.slug}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant capitalize">
                    {page.type}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        page.status === "published"
                          ? "bg-green-500/10 text-green-400"
                          : page.status === "archived"
                          ? "bg-on-surface-variant/10 text-on-surface-variant"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {page.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant/80">
                    {new Date(page.createdAt).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4 space-x-1.5 ${locale === "ar" ? "text-left space-x-reverse" : "text-right"}`}>
                    <button
                      onClick={() => router.push(`/pages/${page.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">edit</span>
                      {t.actionEdit || "Edit"}
                    </button>
                    <a
                      href={`${STOREFRONT_BASE_URL}/${locale}/pages/${page.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-green-500 text-on-surface-variant hover:text-green-500 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                      {t.actionView || "View"}
                    </a>
                    <button
                      onClick={() => handleDelete(page.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-red-500 text-on-surface-variant hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">delete</span>
                      {t.actionDelete || "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {t.createPageWizard || "Create Page Wizard"}
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.englishTitleLabel || "English Title *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. About Us"
                    value={titleEn}
                    onChange={(e) => {
                      setTitleEn(e.target.value);
                      if (!slug) {
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                      }
                    }}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.arabicTitleLabel || "Arabic Title (Optional)"}
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: من نحن"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-right"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.pageSlugLabel || "Slug *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. about-us"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.pageTypeLabel || "Page Type"}
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
                  >
                    <option value="custom">{t.pageTypeCustom || "Custom Block Page"}</option>
                    <option value="policy">{t.pageTypePolicy || "Policy / Terms Page"}</option>
                    <option value="faq">{t.pageTypeFaq || "FAQ Page"}</option>
                  </select>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-high/40 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold hover:bg-secondary/40 text-on-surface transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  {creating ? t.creating : t.saveAndContinue}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
