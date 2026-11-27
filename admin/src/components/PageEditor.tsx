"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { adminFetch, API_BASE_URL, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import ImageUploadField from "./ImageUploadField";
import FocusKeywordsInput from "./FocusKeywordsInput";

interface PageTranslation {
  locale: string;
  title: string;
  excerpt?: string;
}

interface PageBlock {
  id?: string;
  locale: string;
  blockType: string;
  data: any;
  sortOrder: number;
  isEnabled: boolean;
}

interface Page {
  id: string;
  slug: string;
  type: string;
  status: "draft" | "published" | "archived";
  translations: PageTranslation[];
  blocks: PageBlock[];
}

interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageId?: string;
  robots?: string;
  schemaJson?: any;
  focusKeyword?: string;
}

export default function PageEditor() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { locale, t } = useLanguage();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"content" | "seo">("content");
  const [localeTab, setLocaleTab] = useState<"en" | "ar">("en");

  // Form states for general meta
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("custom");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");

  // Localized general content
  const [titleEn, setTitleEn] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [excerptAr, setExcerptAr] = useState("");

  // Block states
  const [blocksEn, setBlocksEn] = useState<PageBlock[]>([]);
  const [blocksAr, setBlocksAr] = useState<PageBlock[]>([]);

  // SEO states (per locale)
  const [seoEn, setSeoEn] = useState<SeoMetadata>({});
  const [seoAr, setSeoAr] = useState<SeoMetadata>({});

  const fetchPageData = async () => {
    setLoading(true);
    try {
      const pageRes = await adminFetch(`http://localhost:5000/v1/admin/pages/${id}`);
      if (!pageRes.ok) {
        alert(locale === "ar" ? "فشل في تحميل تفاصيل الصفحة." : "Failed to load page details.");
        router.push("/pages");
        return;
      }
      const pageBody = await pageRes.json();
      const pageData: Page = pageBody.data ?? pageBody;
      setPage(pageData);

      // Map base properties
      setSlug(pageData.slug);
      setType(pageData.type);
      setStatus(pageData.status);

      // Map translations
      const tEn = pageData.translations?.find((tran) => tran.locale === "en");
      const tAr = pageData.translations?.find((tran) => tran.locale === "ar");
      setTitleEn(tEn?.title || "");
      setExcerptEn(tEn?.excerpt || "");
      setTitleAr(tAr?.title || "");
      setExcerptAr(tAr?.excerpt || "");

      // Map blocks
      const pageBlocks = pageData.blocks ?? [];
      setBlocksEn(pageBlocks.filter((b) => b.locale === "en"));
      setBlocksAr(pageBlocks.filter((b) => b.locale === "ar"));

      // Fetch SEO
      const seoRes = await adminFetch(`http://localhost:5000/v1/admin/seo/page/${id}`);
      if (seoRes.ok) {
        const seoBody = await seoRes.json();
        const seoList = seoBody.data ?? seoBody;
        if (Array.isArray(seoList)) {
          const sEn = seoList.find((s: any) => s.locale === "en");
          const sAr = seoList.find((s: any) => s.locale === "ar");
          if (sEn) setSeoEn(sEn);
          if (sAr) setSeoAr(sAr);
        }
      }
    } catch (err) {
      console.error(err);
      alert(locale === "ar" ? "خطأ في تحميل تفاصيل الصفحة." : "Error loading page details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, [id]);

  // Block handlers
  const addBlock = (localeKey: "en" | "ar", blockType: string) => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;

    let defaultData = {};
    if (blockType === "heading") {
      defaultData = { text: localeKey === "ar" ? "عنوان جديد" : "New Heading", level: 2 };
    } else if (blockType === "rich_text") {
      defaultData = { html: localeKey === "ar" ? "<p>اكتب محتوى الفقرة هنا...</p>" : "<p>Write rich paragraph text here...</p>" };
    } else if (blockType === "image") {
      defaultData = { imageUrl: "/placeholder-product.png", alt: "Image Description", caption: "" };
    } else if (blockType === "product_grid") {
      defaultData = { title: localeKey === "ar" ? "منتجات مميزة" : "Featured Products", limit: 4, categoryId: "" };
    } else if (blockType === "faq") {
      defaultData = { items: [{ question: localeKey === "ar" ? "السؤال؟" : "Question?", answer: localeKey === "ar" ? "الإجابة وتوضيحها." : "Answer description." }] };
    } else if (blockType === "contact_form_embed") {
      defaultData = { title: localeKey === "ar" ? "اتصل بنا" : "Contact Us", formId: "default" };
    }

    const newBlock: PageBlock = {
      locale: localeKey,
      blockType,
      data: defaultData,
      sortOrder: list.length,
      isEnabled: true,
    };

    setter([...list, newBlock]);
  };

  const updateBlockData = (localeKey: "en" | "ar", index: number, field: string, value: any) => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;

    const updated = [...list];
    updated[index] = {
      ...updated[index],
      data: {
        ...updated[index].data,
        [field]: value,
      },
    };
    setter(updated);
  };

  const removeBlock = (localeKey: "en" | "ar", index: number) => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;
    setter(list.filter((_, idx) => idx !== index).map((b, idx) => ({ ...b, sortOrder: idx })));
  };

  const moveBlock = (localeKey: "en" | "ar", index: number, direction: "up" | "down") => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;

    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === list.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...list];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    // Re-assign sortOrder
    setter(updated.map((b, idx) => ({ ...b, sortOrder: idx })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        slug: slug.toLowerCase().replace(/[^a-z0-9-_]/g, ""),
        type,
        status,
        translations: [
          { locale: "en", title: titleEn, excerpt: excerptEn },
          ...(titleAr || excerptAr ? [{ locale: "ar", title: titleAr, excerpt: excerptAr }] : []),
        ],
        blocks: [
          ...blocksEn.map((b, idx) => ({ ...b, sortOrder: idx })),
          ...blocksAr.map((b, idx) => ({ ...b, sortOrder: idx })),
        ],
      };

      // 1. Update page main and blocks
      const pageRes = await adminFetch(`http://localhost:5000/v1/admin/pages/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (!pageRes.ok) {
        const errData = await pageRes.json().catch(() => ({}));
        alert(errData.message || (locale === "ar" ? "فشل في تحديث الصفحة." : "Failed to update page data."));
        setSaving(false);
        return;
      }

      // 2. Save SEO (English)
      if (seoEn.metaTitle || seoEn.metaDescription || seoEn.focusKeyword) {
        await adminFetch(`${API_BASE_URL}/v1/admin/seo/page/${id}/en`, {
          method: "PUT",
          body: JSON.stringify({
            metaTitle: seoEn.metaTitle,
            metaDescription: seoEn.metaDescription,
            canonicalUrl: seoEn.canonicalUrl,
            ogTitle: seoEn.ogTitle,
            ogDescription: seoEn.ogDescription,
            ogImageId: seoEn.ogImageId || undefined,
            robots: seoEn.robots || "index, follow",
            schemaJson: typeof seoEn.schemaJson === "string" && seoEn.schemaJson ? JSON.parse(seoEn.schemaJson) : seoEn.schemaJson,
            focusKeyword: seoEn.focusKeyword,
          }),
        });
      }

      // 3. Save SEO (Arabic)
      if (seoAr.metaTitle || seoAr.metaDescription || seoAr.focusKeyword) {
        await adminFetch(`${API_BASE_URL}/v1/admin/seo/page/${id}/ar`, {
          method: "PUT",
          body: JSON.stringify({
            metaTitle: seoAr.metaTitle,
            metaDescription: seoAr.metaDescription,
            canonicalUrl: seoAr.canonicalUrl,
            ogTitle: seoAr.ogTitle,
            ogDescription: seoAr.ogDescription,
            ogImageId: seoAr.ogImageId || undefined,
            robots: seoAr.robots || "index, follow",
            schemaJson: typeof seoAr.schemaJson === "string" && seoAr.schemaJson ? JSON.parse(seoAr.schemaJson) : seoAr.schemaJson,
            focusKeyword: seoAr.focusKeyword,
          }),
        });
      }

      alert(t.pageSavedSuccess || "Page successfully saved!");
      fetchPageData();
    } catch (err) {
      console.error(err);
      alert(t.pageSaveFailed || "Error saving page.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-on-surface-variant font-light text-sm">
        {t.loadingPageEditor || "Loading editor data..."}
      </div>
    );
  }

  const currentBlocks = localeTab === "en" ? blocksEn : blocksAr;
  const currentSeo = localeTab === "en" ? seoEn : seoAr;
  const setCurrentSeo = localeTab === "en" ? setSeoEn : setSeoAr;

  const getBlockTypeLabel = (blockType: string) => {
    if (blockType === "heading") return t.blockHeadingLabel || "Block: Heading";
    if (blockType === "rich_text") return t.blockParagraphLabel || "Block: Rich Text / Paragraph";
    if (blockType === "image") return t.blockImageLabel || "Block: Image";
    if (blockType === "product_grid") return t.blockProductGridLabel || "Block: Product Grid";
    if (blockType === "faq") return t.blockFaqLabel || "Block: FAQ Accordion";
    if (blockType === "contact_form_embed") return t.blockContactFormLabel || "Block: Contact Form Embed";
    return blockType;
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Editor Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-outline-variant">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-1">
            <span className="cursor-pointer hover:underline text-primary" onClick={() => router.push("/pages")}>
              {t.customPagesCMS || "Pages (CMS)"}
            </span>
            <span>{locale === "ar" ? "&lt;" : "&gt;"}</span>
            <span className="font-semibold text-on-surface">{t.pageEditorTitle || "Edit Page"}</span>
          </div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">
            {localeTab === "en" ? titleEn || "Untitled Page" : titleAr || "صفحة غير معنونة"}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => router.push("/pages")}
            className="border border-outline-variant hover:bg-secondary/40 text-on-surface text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer bg-secondary"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm"
          >
            {saving ? t.savingPage : t.savePageBtn}
          </button>
        </div>
      </div>

      {/* Editor Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Meta Sidebar */}
        <div className="lg:col-span-1 space-y-6 border border-outline-variant bg-surface-container-low/40 p-5 rounded-2xl">
          <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant pb-2.5">
            {t.pageConfiguration || "Page Configuration"}
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                {t.pageStatusCol || "Status"}
              </label>
              <select
                value={status}
                onChange={(e: any) => setStatus(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
              >
                <option value="draft">{t.draftOpt}</option>
                <option value="published">{t.publishedOpt}</option>
                <option value="archived">{t.archivedOpt}</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                {t.pageSlugLabel || "Slug / Path *"}
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                {t.pageTypeLabel || "Page Type"}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
              >
                <option value="custom">{t.pageTypeCustom || "Custom Block Page"}</option>
                <option value="policy">{t.pageTypePolicy || "Policy / Terms Page"}</option>
                <option value="faq">{t.pageTypeFaq || "FAQ Page"}</option>
              </select>
            </div>

            <div className="pt-2 border-t border-outline-variant/60">
              <span className="text-[10px] text-on-surface-variant font-light block">
                {t.linkStorefrontPreview || "Link to Storefront:"}
              </span>
              <a
                href={`${STOREFRONT_BASE_URL}/${localeTab}/pages/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-primary hover:underline font-mono break-all inline-block mt-1 text-left"
                dir="ltr"
              >
                /pages/{slug}
              </a>
            </div>
          </div>
        </div>

        {/* Editor Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tabs header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface-container-high/40 border border-outline-variant p-3 rounded-2xl">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("content")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeTab === "content" ? "bg-primary text-on-primary" : "text-on-surface hover:bg-secondary/40"
                }`}
              >
                {t.contentBlocksTab || "Content Blocks"}
              </button>
              <button
                onClick={() => setActiveTab("seo")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeTab === "seo" ? "bg-primary text-on-primary" : "text-on-surface hover:bg-secondary/40"
                }`}
              >
                {t.seoMetadataTab || "SEO Metadata"}
              </button>
            </div>

            {/* Locale selector */}
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">{t.languageLabel || "Language:"}</span>
              <div className="bg-secondary rounded-lg p-0.5 border border-outline-variant flex">
                <button
                  onClick={() => setLocaleTab("en")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider cursor-pointer ${
                    localeTab === "en" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLocaleTab("ar")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider cursor-pointer ${
                    localeTab === "ar" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  العربية
                </button>
              </div>
            </div>
          </div>

          {/* Tab 1: Content Blocks */}
          {activeTab === "content" && (
            <div className="space-y-6">
              {/* Localized Details */}
              <div className="border border-outline-variant bg-surface-container-low/20 p-5 rounded-2xl space-y-4">
                <h3 className="font-headline font-bold text-xs text-on-surface">{(t.pageInfoTab || "Page Information") + " (" + localeTab.toUpperCase() + ")"}</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                      {(t.pageTitleLabel || "Page Title") + " (" + localeTab.toUpperCase() + ")"}
                    </label>
                    <input
                      type="text"
                      value={localeTab === "en" ? titleEn : titleAr}
                      onChange={(e) => (localeTab === "en" ? setTitleEn(e.target.value) : setTitleAr(e.target.value))}
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                      dir={localeTab === "ar" ? "rtl" : "ltr"}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                      {(t.pageExcerptLabel || "Excerpt / Subtitle") + " (" + localeTab.toUpperCase() + ")"}
                    </label>
                    <textarea
                      value={localeTab === "en" ? excerptEn : excerptAr}
                      onChange={(e) => (localeTab === "en" ? setExcerptEn(e.target.value) : setExcerptAr(e.target.value))}
                      rows={2}
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none resize-y"
                      dir={localeTab === "ar" ? "rtl" : "ltr"}
                    />
                  </div>
                </div>
              </div>

              {/* Page Blocks Editor */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-headline font-bold text-sm text-on-surface">{t.blocksStructure || "Blocks Structure"}</h3>
                  <span className="text-xs text-on-surface-variant">{currentBlocks.length} {t.blocksConfigured || "Blocks configured"}</span>
                </div>

                <div className="space-y-4">
                  {currentBlocks.map((block, idx) => (
                    <div
                      key={idx}
                      className="border border-outline-variant bg-surface-container-low/40 rounded-xl overflow-hidden shadow-sm hover:shadow transition-shadow"
                    >
                      {/* Block Title Bar */}
                      <div className="px-4 py-3 bg-surface-container-high/40 border-b border-outline-variant flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-on-surface uppercase tracking-wider text-[10px]">
                            {getBlockTypeLabel(block.blockType)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveBlock(localeTab, idx, "up")}
                            disabled={idx === 0}
                            className="p-1 hover:bg-secondary rounded text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-40"
                          >
                            <span className="material-symbols-outlined text-sm">arrow_upward</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(localeTab, idx, "down")}
                            disabled={idx === currentBlocks.length - 1}
                            className="p-1 hover:bg-secondary rounded text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-40"
                          >
                            <span className="material-symbols-outlined text-sm">arrow_downward</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(localeTab, idx)}
                            className="p-1 hover:bg-red-500/10 rounded text-on-surface-variant hover:text-red-400 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Block Form Content */}
                      <div className="p-4 space-y-3">
                        {block.blockType === "heading" && (
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-3">
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockHeadingTextPlaceholder || "Heading Text"}</label>
                              <input
                                type="text"
                                value={block.data.text || ""}
                                onChange={(e) => updateBlockData(localeTab, idx, "text", e.target.value)}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                                dir={localeTab === "ar" ? "rtl" : "ltr"}
                              />
                            </div>
                            <div className="col-span-1">
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockHeadingLevel || "Heading Level"}</label>
                              <select
                                value={block.data.level || 2}
                                onChange={(e) => updateBlockData(localeTab, idx, "level", parseInt(e.target.value))}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-semibold"
                              >
                                <option value={1}>H1</option>
                                <option value={2}>H2</option>
                                <option value={3}>H3</option>
                                <option value={4}>H4</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {block.blockType === "rich_text" && (
                          <div>
                            <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockParagraphHtmlPlaceholder || "Paragraph Content (HTML)"}</label>
                            <textarea
                              value={block.data.html || ""}
                              onChange={(e) => updateBlockData(localeTab, idx, "html", e.target.value)}
                              rows={5}
                              className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-mono text-left"
                              dir="ltr"
                            />
                          </div>
                        )}

                        {block.blockType === "image" && (
                          <div className="space-y-4">
                            <ImageUploadField
                              label={t.blockImageUrlPlaceholder || "Block Image Upload"}
                              value={block.data.imageUrl || ""}
                              onChange={(url, mediaId) => {
                                updateBlockData(localeTab, idx, "imageUrl", url);
                                updateBlockData(localeTab, idx, "mediaId", mediaId || "");
                              }}
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockImageAltPlaceholder || "Alt text"}</label>
                                <input
                                  type="text"
                                  value={block.data.alt || ""}
                                  onChange={(e) => updateBlockData(localeTab, idx, "alt", e.target.value)}
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">Caption</label>
                                <input
                                  type="text"
                                  value={block.data.caption || ""}
                                  onChange={(e) => updateBlockData(localeTab, idx, "caption", e.target.value)}
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {block.blockType === "product_grid" && (
                          <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2">
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockProductGridTitlePlaceholder || "Grid Title"}</label>
                              <input
                                type="text"
                                value={block.data.title || ""}
                                onChange={(e) => updateBlockData(localeTab, idx, "title", e.target.value)}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                              />
                            </div>
                            <div className="col-span-1">
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockProductGridLimit || "Limit"}</label>
                              <input
                                type="number"
                                value={block.data.limit || 4}
                                onChange={(e) => updateBlockData(localeTab, idx, "limit", parseInt(e.target.value))}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {block.blockType === "faq" && (
                          <div className="space-y-2">
                            <label className="block text-[9px] font-bold text-on-surface-variant uppercase">{t.blockFaqLabel || "FAQ Accordion Items"}</label>
                            {(block.data.items || []).map((faqItem: any, faqIdx: number) => (
                              <div key={faqIdx} className="p-3 border border-outline-variant/60 rounded bg-secondary/20 space-y-2">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="font-semibold text-primary">Item #{faqIdx + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedItems = [...block.data.items];
                                      updatedItems.splice(faqIdx, 1);
                                      updateBlockData(localeTab, idx, "items", updatedItems);
                                    }}
                                    className="text-red-400 hover:underline cursor-pointer"
                                  >
                                    {t.removeFaqItem || "Remove Item"}
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  placeholder={localeTab === "ar" ? "السؤال" : "Question"}
                                  value={faqItem.question || ""}
                                  onChange={(e) => {
                                    const updatedItems = [...block.data.items];
                                    updatedItems[faqIdx].question = e.target.value;
                                    updateBlockData(localeTab, idx, "items", updatedItems);
                                  }}
                                  className="w-full bg-secondary border border-outline-variant/60 rounded px-2.5 py-1.5 text-xs text-on-surface"
                                  dir={localeTab === "ar" ? "rtl" : "ltr"}
                                />
                                <textarea
                                  placeholder={localeTab === "ar" ? "الإجابة" : "Answer"}
                                  value={faqItem.answer || ""}
                                  onChange={(e) => {
                                    const updatedItems = [...block.data.items];
                                    updatedItems[faqIdx].answer = e.target.value;
                                    updateBlockData(localeTab, idx, "items", updatedItems);
                                  }}
                                  rows={2}
                                  className="w-full bg-secondary border border-outline-variant/60 rounded px-2.5 py-1.5 text-xs text-on-surface"
                                  dir={localeTab === "ar" ? "rtl" : "ltr"}
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const items = block.data.items || [];
                                updateBlockData(localeTab, idx, "items", [...items, { question: "", answer: "" }]);
                              }}
                              className="text-primary hover:underline font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-xs">add</span> {t.addFaqItem || "Add FAQ Item"}
                            </button>
                          </div>
                        )}

                        {block.blockType === "contact_form_embed" && (
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockContactFormTitlePlaceholder || "Form Embed Title"}</label>
                              <input
                                type="text"
                                value={block.data.title || ""}
                                onChange={(e) => updateBlockData(localeTab, idx, "title", e.target.value)}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold text-on-surface-variant uppercase mb-1">{t.blockContactFormId || "Form ID"}</label>
                              <input
                                type="text"
                                value={block.data.formId || ""}
                                onChange={(e) => updateBlockData(localeTab, idx, "formId", e.target.value)}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none text-left font-mono"
                                dir="ltr"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Block Options */}
                <div className="border border-dashed border-outline-variant p-5 rounded-2xl bg-secondary/10 flex flex-col items-center justify-center text-center">
                  <span className="text-xs text-on-surface font-semibold mb-3">{t.addBlockLabel || "Add Content Block"}</span>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {["heading", "rich_text", "image", "product_grid", "faq", "contact_form_embed"].map((typeKey) => (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => addBlock(localeTab, typeKey)}
                        className="bg-secondary hover:bg-secondary-hover border border-outline-variant text-[11px] font-semibold text-on-surface-variant hover:text-on-surface px-3 py-2 rounded-lg cursor-pointer transition-colors"
                      >
                        + {typeKey.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: SEO Editor */}
          {activeTab === "seo" && (
            <div className="border border-outline-variant bg-surface-container-low/20 p-6 rounded-2xl space-y-6">
              <div>
                <h3 className="font-headline font-bold text-sm text-on-surface">{t.seoMetaFieldsTitle || "SEO Metadata"}</h3>
                <p className="text-[11px] text-on-surface-variant mt-1 font-light">
                  {t.seoMetaFieldsSubtitle || "Tailor the metadata used by search engines and social cards when crawling this custom page."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.metaTitleLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. About Our Premium Security Solutions | Black Point"
                    value={currentSeo.metaTitle || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, metaTitle: e.target.value })}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                  <p className="text-[10px] text-on-surface-variant mt-1">{t.metaTitleHelp}</p>
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.metaDescriptionLabel}
                  </label>
                  <textarea
                    placeholder="Provide a detailed meta summary for search results snippets..."
                    value={currentSeo.metaDescription || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, metaDescription: e.target.value })}
                    rows={3}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none resize-y"
                  />
                  <p className="text-[10px] text-on-surface-variant mt-1">{t.metaDescriptionHelp}</p>
                </div>

                <div className="col-span-2">
                  <FocusKeywordsInput
                    label={t.focusKeywordLabel || "Focus Keywords"}
                    value={currentSeo.focusKeyword || ""}
                    onChange={(joined) => setCurrentSeo({ ...currentSeo, focusKeyword: joined })}
                    dir={localeTab === "ar" ? "rtl" : "ltr"}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.canonicalUrlLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://example.com/en/pages/about-us"
                    value={currentSeo.canonicalUrl || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, canonicalUrl: e.target.value })}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left font-mono"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.ogTitleLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="Title for social platforms"
                    value={currentSeo.ogTitle || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, ogTitle: e.target.value })}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.robotsPolicyLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. index, follow"
                    value={currentSeo.robots || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, robots: e.target.value })}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none text-left font-mono"
                    dir="ltr"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.ogDescriptionLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="Short description for social previews"
                    value={currentSeo.ogDescription || ""}
                    onChange={(e) => setCurrentSeo({ ...currentSeo, ogDescription: e.target.value })}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.customSchemaLabel}
                  </label>
                  <textarea
                    placeholder='e.g. { "@context": "https://schema.org", "@type": "WebPage", "name": "About" }'
                    value={
                      typeof currentSeo.schemaJson === "object"
                        ? JSON.stringify(currentSeo.schemaJson, null, 2)
                        : currentSeo.schemaJson || ""
                    }
                    onChange={(e) => setCurrentSeo({ ...currentSeo, schemaJson: e.target.value })}
                    rows={4}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
