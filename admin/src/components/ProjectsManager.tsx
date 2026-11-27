"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, API_BASE_URL, resolveMediaUrl } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import ImageUploadField from "./ImageUploadField";

export interface ProjectItem {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
  locationEn: string;
  locationAr: string;
  summaryEn: string;
  summaryAr: string;
  coverImageUrl: string;
  completionDate?: string;
  isFeatured?: boolean;
}

export default function ProjectsManager() {
  const { locale } = useLanguage();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [slug, setSlug] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [categoryEn, setCategoryEn] = useState("Access Control & Gates");
  const [categoryAr, setCategoryAr] = useState("أنظمة التحكم بالدخول والبوابات");
  const [locationEn, setLocationEn] = useState("");
  const [locationAr, setLocationAr] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [summaryAr, setSummaryAr] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/projects`);
      if (res.ok) {
        const body = await res.json();
        setProjects(Array.isArray(body.data ?? body) ? body.data ?? body : []);
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setEditingProject(null);
    setSlug("");
    setTitleEn("");
    setTitleAr("");
    setCategoryEn("Access Control & Gates");
    setCategoryAr("أنظمة التحكم بالدخول والبوابات");
    setLocationEn("");
    setLocationAr("");
    setSummaryEn("");
    setSummaryAr("");
    setCoverImageUrl("");
    setCompletionDate("");
    setIsFeatured(true);
    setShowModal(true);
  };

  const openEditModal = (proj: ProjectItem) => {
    setEditingProject(proj);
    setSlug(proj.slug || "");
    setTitleEn(proj.titleEn || "");
    setTitleAr(proj.titleAr || "");
    setCategoryEn(proj.categoryEn || "");
    setCategoryAr(proj.categoryAr || "");
    setLocationEn(proj.locationEn || "");
    setLocationAr(proj.locationAr || "");
    setSummaryEn(proj.summaryEn || "");
    setSummaryAr(proj.summaryAr || "");
    setCoverImageUrl(proj.coverImageUrl || "");
    setCompletionDate(proj.completionDate || "");
    setIsFeatured(proj.isFeatured !== false);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() && !titleAr.trim()) {
      alert(locale === "ar" ? "يرجى إدخال اسم المشروع" : "Please enter a project title");
      return;
    }

    setSaving(true);
    try {
      const generatedSlug =
        slug.trim() ||
        titleEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        `project-${Date.now()}`;

      const payload = {
        slug: generatedSlug,
        titleEn: titleEn.trim(),
        titleAr: titleAr.trim() || titleEn.trim(),
        categoryEn: categoryEn.trim(),
        categoryAr: categoryAr.trim(),
        locationEn: locationEn.trim(),
        locationAr: locationAr.trim(),
        summaryEn: summaryEn.trim(),
        summaryAr: summaryAr.trim(),
        coverImageUrl: coverImageUrl.startsWith(API_BASE_URL)
          ? coverImageUrl.replace(API_BASE_URL, "")
          : coverImageUrl,
        completionDate: completionDate.trim(),
        isFeatured,
      };

      const url = editingProject
        ? `${API_BASE_URL}/v1/admin/projects/${editingProject.id}`
        : `${API_BASE_URL}/v1/admin/projects`;
      const method = editingProject ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        fetchProjects();
      } else {
        alert(locale === "ar" ? "فشل حفظ المشروع." : "Failed to save project.");
      }
    } catch {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error connecting to API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        locale === "ar"
          ? "هل أنت متأكد من حذف هذا المشروع؟"
          : "Are you sure you want to delete this project?"
      )
    ) {
      return;
    }

    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/projects/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchProjects();
      }
    } catch {
      alert("Error deleting project");
    }
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <div>
          <h2 className="text-xl font-bold font-headline text-on-surface">
            {locale === "ar" ? "إدارة سابقة الأعمال والمشاريع" : "Completed Projects Portfolio"}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {locale === "ar"
              ? "أضف المشاريع المنفذة الفعلىة لعرضها في الصفحة الرئيسية وصفحة من نحن وصفحة المشاريع."
              : "Manage verified completed security projects displayed on the Homepage, About Us, and Projects pages."}
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          {locale === "ar" ? "إضافة مشروع جديد" : "Add Verified Project"}
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-on-surface-variant">
          {locale === "ar" ? "جاري تحميل المشاريع..." : "Loading projects..."}
        </div>
      ) : projects.length === 0 ? (
        <div className="border border-dashed border-outline-variant rounded-2xl bg-white p-12 text-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-primary/60">domain_verification</span>
          <h3 className="text-sm font-bold text-on-surface">
            {locale === "ar" ? "لم يتم إضافة مشاريع بعد" : "No Completed Projects Added Yet"}
          </h3>
          <p className="text-xs text-on-surface-variant max-w-md mx-auto">
            {locale === "ar"
              ? "حرصاً على المصداقية، لا يتم عرض أي مشاريع افتراضية. اضغط على الزر أعلاه لإضافة مشاريع بلاك بوينت المنفذة."
              : "To maintain strict business authenticity, no fabricated projects are shown. Click 'Add Verified Project' above to publish real installations."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="border border-outline-variant rounded-2xl bg-white shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-secondary border-b border-outline-variant flex items-center justify-center overflow-hidden relative">
                  {proj.coverImageUrl ? (
                    <img
                      src={resolveMediaUrl(proj.coverImageUrl)}
                      alt={proj.titleEn}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant/40">
                      apartment
                    </span>
                  )}
                  {proj.isFeatured && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary text-white shadow-sm">
                      {locale === "ar" ? "مميز" : "Featured"}
                    </span>
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-primary font-semibold">
                    <span>{locale === "ar" ? proj.categoryAr || proj.categoryEn : proj.categoryEn}</span>
                    {proj.locationEn && (
                      <span className="text-on-surface-variant">
                        {locale === "ar" ? proj.locationAr || proj.locationEn : proj.locationEn}
                      </span>
                    )}
                  </div>
                  <h3 className="font-headline font-bold text-base text-on-surface">
                    {locale === "ar" ? proj.titleAr || proj.titleEn : proj.titleEn}
                  </h3>
                  <p className="text-xs text-on-surface-variant line-clamp-3">
                    {locale === "ar" ? proj.summaryAr || proj.summaryEn : proj.summaryEn}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 bg-secondary border-t border-outline-variant flex justify-end gap-2">
                <button
                  onClick={() => openEditModal(proj)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  {locale === "ar" ? "تعديل" : "Edit"}
                </button>
                <button
                  onClick={() => handleDelete(proj.id)}
                  className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                >
                  {locale === "ar" ? "حذف" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-outline-variant rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-outline-variant pb-3">
              <h3 className="font-headline font-bold text-base text-on-surface">
                {editingProject
                  ? locale === "ar"
                    ? "تعديل المشروع"
                    : "Edit Project"
                  : locale === "ar"
                  ? "إضافة مشروع جديد"
                  : "Add Verified Project"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <ImageUploadField
                label={locale === "ar" ? "صورة المشروع" : "Project Cover Image"}
                value={coverImageUrl}
                onChange={(url) => setCoverImageUrl(url)}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1">
                    Project Title (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
                    اسم المشروع (AR) *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    dir="rtl"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface text-right"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1">
                    Solution Category (EN)
                  </label>
                  <input
                    type="text"
                    value={categoryEn}
                    onChange={(e) => setCategoryEn(e.target.value)}
                    placeholder="e.g. Access Control & Parking Barriers"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
                    تصنيف الحل الأمني (AR)
                  </label>
                  <input
                    type="text"
                    value={categoryAr}
                    onChange={(e) => setCategoryAr(e.target.value)}
                    dir="rtl"
                    placeholder="مثال: البوابات الإلكترونية والتحكم بالدخول"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface text-right"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1">
                    Location / Client Sector (EN)
                  </label>
                  <input
                    type="text"
                    value={locationEn}
                    onChange={(e) => setLocationEn(e.target.value)}
                    placeholder="e.g. New Cairo, Egypt"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
                    الموقع / القطاع (AR)
                  </label>
                  <input
                    type="text"
                    value={locationAr}
                    onChange={(e) => setLocationAr(e.target.value)}
                    dir="rtl"
                    placeholder="مثال: القاهرة الجديدة"
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase text-on-surface-variant mb-1">
                  Project Scope & Summary (EN)
                </label>
                <textarea
                  rows={3}
                  value={summaryEn}
                  onChange={(e) => setSummaryEn(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
                  ملخص وتفاصيل المشروع (AR)
                </label>
                <textarea
                  rows={3}
                  value={summaryAr}
                  onChange={(e) => setSummaryAr(e.target.value)}
                  dir="rtl"
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface text-right"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="font-semibold text-on-surface">
                  {locale === "ar"
                    ? "عرض في الصفحة الرئيسية وصفحة من نحن"
                    : "Feature on Homepage & About Us Page"}
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-4 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-outline-variant bg-secondary text-on-surface font-semibold cursor-pointer"
                >
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary-hover cursor-pointer"
                >
                  {saving
                    ? locale === "ar"
                      ? "جاري الحفظ..."
                      : "Saving..."
                    : locale === "ar"
                    ? "حفظ المشروع"
                    : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

