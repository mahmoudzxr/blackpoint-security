"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { adminFetch, API_BASE_URL, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import ImageUploadField from "./ImageUploadField";
import FocusKeywordsInput from "./FocusKeywordsInput";

interface BlogPostTranslation {
  locale: string;
  title: string;
  excerpt?: string;
  bodyBlocks: any[];
}

interface BlogCategory {
  id: string;
  slug: string;
  name: string;
}

interface BlogTag {
  id: string;
  slug: string;
  name: string;
}

interface BlogPost {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  categoryId?: string;
  featuredImageId?: string;
  featuredImageUrl?: string;
  translations: BlogPostTranslation[];
  tags: Array<{ blogTagId: string; blogTag: BlogTag }>;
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
  focusKeywords?: string[];
}

export default function BlogPostEditor() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { locale, t } = useLanguage();
  const isAr = locale === "ar";
  const [post, setPost] = useState<BlogPost | null>(null);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [allTags, setAllTags] = useState<BlogTag[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState<"content" | "seo">("content");
  const [localeTab, setLocaleTab] = useState<"en" | "ar">("en");

  // Post Meta
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [categoryId, setCategoryId] = useState("");
  const [featuredImageId, setFeaturedImageId] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  // Translations
  const [titleEn, setTitleEn] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [blocksEn, setBlocksEn] = useState<any[]>([]);

  const [titleAr, setTitleAr] = useState("");
  const [excerptAr, setExcerptAr] = useState("");
  const [blocksAr, setBlocksAr] = useState<any[]>([]);

  // SEO
  const [seoEn, setSeoEn] = useState<SeoMetadata>({});
  const [seoAr, setSeoAr] = useState<SeoMetadata>({});

  // Inline Link / Format Insertion Modal state for Rich Text
  const [inlineLinkTargetIdx, setInlineLinkTargetIdx] = useState<number | null>(null);
  const [inlineLinkText, setInlineLinkText] = useState("");
  const [inlineLinkUrl, setInlineLinkUrl] = useState("");
  const [inlineLinkNewTab, setInlineLinkNewTab] = useState(true);

  const fetchArticleData = async () => {
    setLoading(true);
    try {
      const [postRes, catRes, tagRes, seoRes, prodRes] = await Promise.all([
        adminFetch(`${API_BASE_URL}/v1/admin/blog/posts/${id}`),
        adminFetch(`${API_BASE_URL}/v1/admin/blog/categories`),
        adminFetch(`${API_BASE_URL}/v1/admin/blog/tags`),
        adminFetch(`${API_BASE_URL}/v1/admin/seo/blog_post/${id}`),
        adminFetch(`${API_BASE_URL}/v1/admin/products`).catch(() => null),
      ]);

      if (!postRes.ok) {
        alert(isAr ? "فشل تحميل بيانات المقال." : "Failed to load blog post details.");
        router.push("/blog");
        return;
      }

      const postBody = await postRes.json();
      const postData: BlogPost = postBody.data ?? postBody;
      setPost(postData);

      setSlug(postData.slug);
      setStatus(postData.status);
      setCategoryId(postData.categoryId || "");
      setFeaturedImageId(postData.featuredImageId || "");
      setSelectedTagIds(
        postData.tags?.map((tg) => tg.blogTagId || tg.blogTag?.id) || []
      );

      const tEn = postData.translations?.find((tr) => tr.locale === "en");
      const tAr = postData.translations?.find((tr) => tr.locale === "ar");

      setTitleEn(tEn?.title || "");
      setExcerptEn(tEn?.excerpt || "");
      setBlocksEn(Array.isArray(tEn?.bodyBlocks) ? tEn.bodyBlocks : []);

      setTitleAr(tAr?.title || "");
      setExcerptAr(tAr?.excerpt || "");
      setBlocksAr(Array.isArray(tAr?.bodyBlocks) ? tAr.bodyBlocks : []);

      if (catRes.ok) {
        const catsBody = await catRes.json();
        setCategories(catsBody.data ?? catsBody);
      }

      if (tagRes.ok) {
        const tagsBody = await tagRes.json();
        setAllTags(tagsBody.data ?? tagsBody);
      }

      if (prodRes && prodRes.ok) {
        const prodBody = await prodRes.json();
        const prodList = prodBody.data ?? prodBody;
        if (Array.isArray(prodList)) setProducts(prodList);
      }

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
      alert(isAr ? "خطأ أثناء تحميل المقال." : "Error loading blog post.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticleData();
  }, [id]);

  // Content Block Handlers
  const addBlock = (localeKey: "en" | "ar", blockType: string) => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;

    let defaultData: any = {};
    if (blockType === "heading") {
      defaultData = {
        text: localeKey === "ar" ? "عنوان فرعي للمقال" : "Article Subheading",
        level: 2,
      };
    } else if (blockType === "rich_text") {
      defaultData = {
        html:
          localeKey === "ar"
            ? "<p>اكتب محتوى الفقرة هنا...</p>"
            : "<p>Write your article paragraph here...</p>",
      };
    } else if (blockType === "image") {
      defaultData = {
        imageUrl: "",
        alt: "",
        caption: "",
        width: "normal",
      };
    } else if (blockType === "link_card") {
      defaultData = {
        title: localeKey === "ar" ? "استكشف حلول البوابات الأمنية" : "Explore Automatic Barrier Gate Solutions",
        description:
          localeKey === "ar"
            ? "تصفح كتالوج بوابات الجراجات وأنظمة التحكم في الدخول المعتمدة من بلاك بوينت."
            : "Browse our full catalog of heavy-duty parking barriers and access control systems.",
        url: `/${localeKey}/products?category=gates`,
        buttonText: localeKey === "ar" ? "فتح الرابط" : "Visit Link",
        openInNewTab: false,
        relFollow: "dofollow",
        style: "primary",
      };
    } else if (blockType === "social_links") {
      defaultData = {
        heading:
          localeKey === "ar"
            ? "تابع بلاك بوينت على منصات التواصل الاجتماعي"
            : "Connect with Black Point Security on Social Media",
        links: [
          {
            platform: "facebook",
            label: localeKey === "ar" ? "صفحتنا على فيسبوك" : "Official Facebook Page",
            url: "https://facebook.com/blackpointsec",
            handle: "@blackpointsec",
          },
          {
            platform: "whatsapp",
            label: localeKey === "ar" ? "تواصل عبر واتساب" : "Direct WhatsApp Support",
            url: "https://wa.me/201202799880",
            handle: "+20 120 279 9880",
          },
        ],
      };
    } else if (blockType === "callout") {
      defaultData = {
        variant: "tip",
        title: localeKey === "ar" ? "نصيحة هندسية مهمة" : "Key Security Takeaway",
        points:
          localeKey === "ar"
            ? [
                "تأكد من اختيار طول ذراع البوابة المناسب لعرض الممر.",
                "استخدم حساسات الأمان المزدوجة (Photocell + Loop Detector) لحماية السيارات.",
              ]
            : [
                "Always match barrier boom length and opening speed to daily vehicle traffic volume.",
                "Combine safety photocells with ground loop detectors to prevent accidental closure.",
              ],
      };
    } else if (blockType === "quote") {
      defaultData = {
        quote:
          localeKey === "ar"
            ? "الاستثمار في أنظمة التحكم بالدخول الموثوقة يرفع كفاءة تأمين المنشأة ويقلل تكاليف الصيانة."
            : "Investing in commercial-grade access control hardware maximizes facility security and minimizes lifecycle maintenance.",
        author: localeKey === "ar" ? "الفريق الهندسي — بلاك بوينت" : "Black Point Engineering Team",
        role: localeKey === "ar" ? "استشاريو الأنظمة الأمنية" : "Security Systems Specialists",
      };
    } else if (blockType === "video") {
      defaultData = {
        videoUrl: "https://www.youtube.com/watch?v=",
        title: localeKey === "ar" ? "فيديو توضيحي للنظام" : "System Demonstration Video",
        caption: "",
      };
    } else if (blockType === "product_spotlight") {
      const firstProd = products[0];
      defaultData = {
        productSlug: firstProd?.slug || "bp-bg3000-automatic-parking-barrier",
        productName:
          firstProd?.translations?.[localeKey]?.name ||
          firstProd?.translations?.en?.name ||
          (localeKey === "ar" ? "بوابة جراج أوتوماتيكية BG3000 Pro" : "BG3000 Pro High-Speed Barrier Gate"),
        productImage: firstProd?.imageUrl || "",
        productPrice: firstProd ? `${(firstProd.salePrice || firstProd.price) / 100} EGP` : "",
        badgeText: localeKey === "ar" ? "منتج موصى به" : "Recommended Equipment",
        ctaText: localeKey === "ar" ? "عرض مواصفات المنتج" : "View Product Specifications",
      };
    } else if (blockType === "table") {
      defaultData = {
        caption: localeKey === "ar" ? "جدول المقارنة الفنية" : "Technical Comparison Table",
        headers:
          localeKey === "ar"
            ? ["المواصفة", "الفئة القياسية", "فئة الخدمة الشاقة (Pro)"]
            : ["Specification", "Standard Series", "Heavy-Duty Pro Series"],
        rows:
          localeKey === "ar"
            ? [
                ["سرعة الفتح", "3.0 ثانية", "1.5 ثانية"],
                ["طول الذراع", "4 متر", "حتى 6 متر تلسكوبي"],
                ["دورة التشغيل اليومية", "متوسطة", "كثيفة 100% (24V Brushless)"],
              ]
            : [
                ["Opening Speed", "3.0 Seconds", "1.5 Seconds High-Speed"],
                ["Boom Length", "4 Meters", "Up to 6m Telescopic"],
                ["Duty Cycle", "Medium Traffic", "100% Continuous Heavy-Duty"],
              ],
      };
    } else if (blockType === "faq") {
      defaultData = {
        items: [
          {
            question: localeKey === "ar" ? "سؤال شائع؟" : "Common Question?",
            answer:
              localeKey === "ar"
                ? "إجابة تفصيلية على السؤال."
                : "Detailed answer explanation.",
          },
        ],
      };
    }

    setter([...list, { blockType, data: defaultData }]);
  };

  const updateBlockData = (
    localeKey: "en" | "ar",
    index: number,
    field: string,
    value: any
  ) => {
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
    setter(list.filter((_, idx) => idx !== index));
  };

  const moveBlock = (
    localeKey: "en" | "ar",
    index: number,
    direction: "up" | "down"
  ) => {
    const list = localeKey === "en" ? blocksEn : blocksAr;
    const setter = localeKey === "en" ? setBlocksEn : setBlocksAr;

    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === list.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...list];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setter(updated);
  };

  const appendHtmlToRichText = (idx: number, snippet: string) => {
    const list = localeTab === "en" ? blocksEn : blocksAr;
    const currentHtml = list[idx]?.data?.html || "";
    updateBlockData(localeTab, idx, "html", `${currentHtml}\n${snippet}`);
  };

  const handleInsertInlineHyperlink = () => {
    if (inlineLinkTargetIdx === null || !inlineLinkUrl.trim()) return;
    const label = inlineLinkText.trim() || inlineLinkUrl.trim();
    const targetAttr = inlineLinkNewTab ? ' target="_blank" rel="noopener noreferrer"' : "";
    const anchorHtml = `<a href="${inlineLinkUrl.trim()}"${targetAttr} class="text-primary font-semibold underline hover:text-primary-hover">${label}</a>`;
    const list = localeTab === "en" ? blocksEn : blocksAr;
    const currentHtml = list[inlineLinkTargetIdx]?.data?.html || "";
    if (currentHtml.endsWith("</p>")) {
      const updatedHtml = currentHtml.slice(0, -4) + ` ${anchorHtml}</p>`;
      updateBlockData(localeTab, inlineLinkTargetIdx, "html", updatedHtml);
    } else {
      updateBlockData(localeTab, inlineLinkTargetIdx, "html", `${currentHtml} ${anchorHtml}`);
    }
    setInlineLinkTargetIdx(null);
    setInlineLinkText("");
    setInlineLinkUrl("");
  };

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      setSelectedTagIds(selectedTagIds.filter((tid) => tid !== tagId));
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        slug: slug.toLowerCase().replace(/[^a-z0-9-_]/g, "-"),
        status,
        categoryId: categoryId || undefined,
        featuredImageId: featuredImageId || undefined,
        tagIds: selectedTagIds,
        translations: [
          {
            locale: "en",
            title: titleEn,
            excerpt: excerptEn,
            bodyBlocks: blocksEn,
          },
          ...(titleAr || excerptAr || blocksAr.length > 0
            ? [
                {
                  locale: "ar",
                  title: titleAr,
                  excerpt: excerptAr,
                  bodyBlocks: blocksAr,
                },
              ]
            : []),
        ],
      };

      const res = await adminFetch(`${API_BASE_URL}/v1/admin/blog/posts/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        alert(
          errData.message ||
            (isAr ? "فشل تحديث المقال." : "Failed to update blog post.")
        );
        setSaving(false);
        return;
      }

      // Save English SEO
      if (seoEn.metaTitle || seoEn.metaDescription || seoEn.focusKeyword) {
        await adminFetch(`${API_BASE_URL}/v1/admin/seo/blog_post/${id}/en`, {
          method: "PUT",
          body: JSON.stringify({
            metaTitle: seoEn.metaTitle,
            metaDescription: seoEn.metaDescription,
            canonicalUrl: seoEn.canonicalUrl,
            ogTitle: seoEn.ogTitle,
            ogDescription: seoEn.ogDescription,
            ogImageId: seoEn.ogImageId || undefined,
            robots: seoEn.robots || "index, follow",
            schemaJson:
              typeof seoEn.schemaJson === "string"
                ? JSON.parse(seoEn.schemaJson)
                : seoEn.schemaJson,
            focusKeyword: seoEn.focusKeyword,
            focusKeywords: seoEn.focusKeywords,
          }),
        });
      }

      // Save Arabic SEO
      if (seoAr.metaTitle || seoAr.metaDescription || seoAr.focusKeyword) {
        await adminFetch(`${API_BASE_URL}/v1/admin/seo/blog_post/${id}/ar`, {
          method: "PUT",
          body: JSON.stringify({
            metaTitle: seoAr.metaTitle,
            metaDescription: seoAr.metaDescription,
            canonicalUrl: seoAr.canonicalUrl,
            ogTitle: seoAr.ogTitle,
            ogDescription: seoAr.ogDescription,
            ogImageId: seoAr.ogImageId || undefined,
            robots: seoAr.robots || "index, follow",
            schemaJson:
              typeof seoAr.schemaJson === "string"
                ? JSON.parse(seoAr.schemaJson)
                : seoAr.schemaJson,
            focusKeyword: seoAr.focusKeyword,
            focusKeywords: seoAr.focusKeywords,
          }),
        });
      }

      alert(t.blogSavedSuccess || "Blog post saved successfully!");
      fetchArticleData();
    } catch (err) {
      console.error(err);
      alert(t.blogSaveFailed || "Error saving blog post.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-on-surface-variant text-sm">
        {t.loadingArticles || "Loading article composer..."}
      </div>
    );
  }

  const currentBlocks = localeTab === "en" ? blocksEn : blocksAr;
  const currentSeo = localeTab === "en" ? seoEn : seoAr;
  const setCurrentSeo = localeTab === "en" ? setSeoEn : setSeoAr;
  const currentTitle = localeTab === "en" ? titleEn : titleAr;
  const currentExcerpt = localeTab === "en" ? excerptEn : excerptAr;

  const getBlockTypeLabel = (blockType: string) => {
    switch (blockType) {
      case "heading":
        return isAr ? "عنوان فرعي (Heading H2/H3/H4)" : "Block: Heading (H2/H3/H4)";
      case "rich_text":
        return isAr ? "فقرة نصية مع روابط (Paragraph + Inline Links)" : "Block: Rich Text & Inline Hyperlinks";
      case "image":
        return isAr ? "صورة داخل المقال (Image)" : "Block: Inline Image";
      case "link_card":
        return isAr ? "بطاقة رابط مستقل / زر توجيه (Standalone Hyperlink / CTA)" : "Block: Standalone Hyperlink / CTA Button";
      case "social_links":
        return isAr ? "روابط منصات التواصل الاجتماعي (Social Media Links)" : "Block: Social Media Links & Embeds";
      case "callout":
        return isAr ? "ملخص نقاط رئيسية / تنبيه (Key Takeaways / Callout)" : "Block: Key Takeaways / Callout Box";
      case "quote":
        return isAr ? "اقتباس خبير (Expert Quote)" : "Block: Expert Quote / Testimonial";
      case "video":
        return isAr ? "فيديو مضمن (YouTube / Video Embed)" : "Block: Video Embed (YouTube / Vimeo)";
      case "product_spotlight":
        return isAr ? "بطاقة تسليط الضوء على منتج (Product Spotlight)" : "Block: Product Spotlight Card";
      case "table":
        return isAr ? "جدول مقارنة فنية (Comparison Table)" : "Block: Technical Comparison Table";
      case "faq":
        return isAr ? "أسئلة شائعة مدعومة بـ Schema (FAQ Accordion)" : "Block: FAQ Accordion (Google Rich Snippet)";
      default:
        return blockType;
    }
  };

  // Live SEO Score Calculator for Google Ranking
  const computeSeoChecks = () => {
    const primaryKw = (
      currentSeo.focusKeywords?.[0] ||
      currentSeo.focusKeyword?.split(",")[0] ||
      ""
    )
      .trim()
      .toLowerCase();

    const bodyText = currentBlocks
      .map((b) => {
        const d = b.data || {};
        return [
          d.text,
          d.html?.replace(/<[^>]+>/g, " "),
          d.title,
          d.description,
          d.quote,
          ...(d.points || []),
          ...(d.items || []).map((i: any) => `${i.question} ${i.answer}`),
        ]
          .filter(Boolean)
          .join(" ");
      })
      .join(" ");

    const wordCount = bodyText.trim().split(/\s+/).filter(Boolean).length;
    const hasHeading = currentBlocks.some((b) => b.blockType === "heading");
    const hasFaq = currentBlocks.some((b) => b.blockType === "faq");
    const hasLinks =
      currentBlocks.some(
        (b) =>
          b.blockType === "link_card" ||
          b.blockType === "social_links" ||
          b.blockType === "product_spotlight"
      ) || bodyText.includes("href=") || currentBlocks.some((b) => String(b.data?.html || "").includes("<a "));
    const hasImagesWithAlt =
      Boolean(featuredImageId) ||
      currentBlocks.some((b) => b.blockType === "image" && b.data?.imageUrl && b.data?.alt);

    const checks = [
      {
        label: isAr
          ? "تحديد كلمة مفتاحية رئيسية (Focus Keyword)"
          : "Primary Focus Keyword configured",
        passed: primaryKw.length > 1,
      },
      {
        label: isAr
          ? "وجود الكلمة المفتاحية في عنوان المقال أو عنوان الميتا"
          : "Focus Keyword appears in Headline or Meta Title",
        passed:
          primaryKw.length > 1 &&
          (`${currentTitle} ${currentSeo.metaTitle || ""}`
            .toLowerCase()
            .includes(primaryKw)),
      },
      {
        label: isAr
          ? "طول وصف الميتا مثالي لمحرك بحث جوجل (80 - 165 حرفاً)"
          : "Meta Description length is optimal for Google (80–165 chars)",
        passed:
          (currentSeo.metaDescription || currentExcerpt).length >= 60 &&
          (currentSeo.metaDescription || currentExcerpt).length <= 170,
      },
      {
        label: isAr
          ? "استخدام عناوين فرعية (H2/H3) لتوليد جدول المحتويات تلقائياً"
          : "Subheadings (H2/H3) included for automatic Table of Contents",
        passed: hasHeading,
      },
      {
        label: isAr
          ? "إضافة روابط داخلية أو خارجية أو روابط تواصل اجتماعي"
          : "Hyperlinks, Product Spotlights, or Social Links included",
        passed: hasLinks,
      },
      {
        label: isAr
          ? "تضمين قسم الأسئلة الشائعة (FAQ) للظهور في نتائج جوجل الغنية"
          : "FAQ Block included for Google FAQPage Rich Snippets",
        passed: hasFaq,
      },
      {
        label: isAr
          ? "تعيين صورة بارزة أو صور مع نص بديل (Alt Text)"
          : "Featured image or inline images with SEO Alt Text",
        passed: hasImagesWithAlt,
      },
      {
        label: isAr
          ? `عمق المحتوى (${wordCount} كلمة حالياً — يفضل +150 كلمة)`
          : `Content depth (${wordCount} words — recommended 150+ words)`,
        passed: wordCount >= 120,
      },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    const score = Math.round((passedCount / checks.length) * 100);
    return { checks, score, wordCount };
  };

  const seoAudit = computeSeoChecks();

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-outline-variant">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-1">
            <span
              className="cursor-pointer hover:underline text-primary font-semibold"
              onClick={() => router.push("/blog")}
            >
              {t.blogPosts || "Blog Posts"}
            </span>
            <span>{isAr ? "<" : ">"}</span>
            <span className="font-semibold text-on-surface">
              {t.articleComposerTitle || "Article Composer"}
            </span>
          </div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">
            {localeTab === "en"
              ? titleEn || "Untitled Article"
              : titleAr || "مقال غير معنون"}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => router.push("/blog")}
            className="border border-outline-variant hover:bg-secondary-hover text-on-surface text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer bg-white"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            {saving ? t.saving : t.saveArticleBtn}
          </button>
        </div>
      </div>

      {/* Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Sidebar Meta & Live Google SEO Score */}
        <div className="lg:col-span-1 space-y-6">
          <div className="border border-outline-variant bg-white p-5 rounded-2xl shadow-xs space-y-4">
            <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant pb-2.5">
              {t.articleConfig || "Article Configuration"}
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                  {t.articleStatusCol || "Status"}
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
                  {t.articleSlugLabel || "Slug *"}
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
                  {t.articleCategoryLabel || "Category"}
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
                >
                  <option value="">{isAr ? "غير مصنف" : "Uncategorized"}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured Image Upload */}
              <div className="pt-2 border-t border-outline-variant">
                <ImageUploadField
                  label={
                    isAr
                      ? "الصورة البارزة للمقال (Featured Image)"
                      : "Featured Cover Image"
                  }
                  value={featuredImageId}
                  onChange={(url) => setFeaturedImageId(url)}
                  locale={locale}
                  aspectClass="aspect-video"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                  {t.articleTagsLabel || "Article Tags"}
                </label>
                <div className="flex flex-wrap gap-1.5 p-2.5 border border-outline-variant rounded-lg bg-secondary/40 max-h-40 overflow-y-auto">
                  {allTags.length === 0 ? (
                    <span className="text-[10px] text-on-surface-variant">
                      {isAr ? "لا توجد وسوم" : "No tags available"}
                    </span>
                  ) : (
                    allTags.map((tag) => {
                      const active = selectedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTag(tag.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all cursor-pointer border ${
                            active
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-on-surface-variant border-outline-variant hover:border-primary"
                          }`}
                        >
                          #{tag.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-outline-variant">
                <span className="text-[10px] text-on-surface-variant block">
                  {t.previewLiveArticle || "Live Storefront URL:"}
                </span>
                <a
                  href={`${STOREFRONT_BASE_URL}/${localeTab}/blog/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-primary hover:underline font-mono break-all inline-block mt-1 text-left"
                  dir="ltr"
                >
                  /blog/{slug}
                </a>
              </div>
            </div>
          </div>

          {/* Live Google Search Ranking Checklist */}
          <div className="border border-outline-variant bg-white p-5 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">
                  travel_explore
                </span>
                <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-on-surface">
                  {isAr ? "تقييم تصدر نتائج جوجل" : "Google Search Rank Score"}
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                  seoAudit.score >= 75
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : seoAudit.score >= 50
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {seoAudit.score}%
              </span>
            </div>

            <ul className="space-y-2 text-[11px]">
              {seoAudit.checks.map((chk, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className={`material-symbols-outlined text-sm mt-0.5 shrink-0 ${
                      chk.passed ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {chk.passed ? "check_circle" : "radio_button_unchecked"}
                  </span>
                  <span
                    className={
                      chk.passed
                        ? "text-on-surface font-medium"
                        : "text-on-surface-variant"
                    }
                  >
                    {chk.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar Tabs */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-outline-variant p-3 rounded-2xl shadow-xs">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("content")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeTab === "content"
                    ? "bg-primary text-white"
                    : "text-on-surface hover:bg-secondary"
                }`}
              >
                {t.articleContentTab || "Article Content & Rich Blocks"}
              </button>
              <button
                onClick={() => setActiveTab("seo")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeTab === "seo"
                    ? "bg-primary text-white"
                    : "text-on-surface hover:bg-secondary"
                }`}
              >
                {t.seoTabLabel || "Google SEO & Search Preview"}
              </button>
            </div>

            {/* Language Toggle */}
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">
                {t.languageLabel || "Language:"}
              </span>
              <div className="bg-secondary rounded-lg p-0.5 border border-outline-variant flex">
                <button
                  onClick={() => setLocaleTab("en")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider cursor-pointer ${
                    localeTab === "en"
                      ? "bg-primary text-white"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLocaleTab("ar")}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider cursor-pointer ${
                    localeTab === "ar"
                      ? "bg-primary text-white"
                      : "text-on-surface-variant hover:text-on-surface"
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
              {/* Headline & Excerpt */}
              <div className="border border-outline-variant bg-white p-5 rounded-2xl space-y-4 shadow-xs">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                      {t.headlineTitleLabel || "Headline / Title"} (
                      {localeTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={localeTab === "en" ? titleEn : titleAr}
                      onChange={(e) =>
                        localeTab === "en"
                          ? setTitleEn(e.target.value)
                          : setTitleAr(e.target.value)
                      }
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                      dir={localeTab === "ar" ? "rtl" : "ltr"}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                      {t.excerptSummaryLabel || "Excerpt / Summary"} (
                      {localeTab.toUpperCase()})
                    </label>
                    <textarea
                      value={localeTab === "en" ? excerptEn : excerptAr}
                      onChange={(e) =>
                        localeTab === "en"
                          ? setExcerptEn(e.target.value)
                          : setExcerptAr(e.target.value)
                      }
                      rows={2}
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none resize-y"
                      dir={localeTab === "ar" ? "rtl" : "ltr"}
                    />
                  </div>
                </div>
              </div>

              {/* Story Blocks */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    {t.storyContentBlocks || "Article Content Blocks"}
                  </h3>
                  <span className="text-xs text-on-surface-variant">
                    {currentBlocks.length}{" "}
                    {t.blocksConfigured || "Blocks configured"}
                  </span>
                </div>

                <div className="space-y-4">
                  {currentBlocks.map((block, idx) => (
                    <div
                      key={idx}
                      className="border border-outline-variant bg-white rounded-xl overflow-hidden shadow-xs"
                    >
                      {/* Block Header */}
                      <div className="px-4 py-3 bg-secondary border-b border-outline-variant flex justify-between items-center text-xs">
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
                            className="p-1 hover:bg-white rounded text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-40"
                            title={isAr ? "تحريك لأعلى" : "Move Up"}
                          >
                            <span className="material-symbols-outlined text-sm">
                              arrow_upward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(localeTab, idx, "down")}
                            disabled={idx === currentBlocks.length - 1}
                            className="p-1 hover:bg-white rounded text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-40"
                            title={isAr ? "تحريك لأسفل" : "Move Down"}
                          >
                            <span className="material-symbols-outlined text-sm">
                              arrow_downward
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(localeTab, idx)}
                            className="p-1 hover:bg-red-50 rounded text-on-surface-variant hover:text-red-600 cursor-pointer"
                            title={isAr ? "حذف الكتلة" : "Remove Block"}
                          >
                            <span className="material-symbols-outlined text-sm">
                              delete
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Block Editor Body */}
                      <div className="p-4 space-y-4">
                        {/* 1. HEADING */}
                        {block.blockType === "heading" && (
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-3">
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {t.blockHeadingTextPlaceholder || "Heading Text"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.text || ""}
                                onChange={(e) =>
                                  updateBlockData(
                                    localeTab,
                                    idx,
                                    "text",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                                dir={localeTab === "ar" ? "rtl" : "ltr"}
                              />
                            </div>
                            <div className="col-span-1">
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {t.blockHeadingLevel || "Level"}
                              </label>
                              <select
                                value={block.data?.level || 2}
                                onChange={(e) =>
                                  updateBlockData(
                                    localeTab,
                                    idx,
                                    "level",
                                    parseInt(e.target.value)
                                  )
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-semibold"
                              >
                                <option value={2}>H2 (Main Section)</option>
                                <option value={3}>H3 (Sub-Section)</option>
                                <option value={4}>H4 (Minor Heading)</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {/* 2. RICH TEXT WITH INLINE HYPERLINK & FORMATTING TOOLBAR */}
                        {block.blockType === "rich_text" && (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase">
                                {isAr
                                  ? "محتوى الفقرة (يدعم الروابط النصية والتنسيق)"
                                  : "Paragraph Content (Supports Inline Hyperlinks & Rich Formatting)"}
                              </label>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineLinkTargetIdx(idx);
                                    setInlineLinkText("");
                                    setInlineLinkUrl("https://");
                                    setInlineLinkNewTab(true);
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-primary/10 text-primary hover:bg-primary hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                >
                                  <span className="material-symbols-outlined text-xs">
                                    add_link
                                  </span>
                                  {isAr ? "+ إدراج رابط داخل الفقرة" : "+ Insert Inline Hyperlink"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    appendHtmlToRichText(
                                      idx,
                                      localeTab === "ar"
                                        ? "<strong>نص عريض مهم</strong>"
                                        : "<strong>Important bold text</strong>"
                                    )
                                  }
                                  className="px-2 py-1 rounded-md bg-secondary border border-outline-variant hover:border-primary text-[10px] font-bold text-on-surface cursor-pointer"
                                >
                                  <strong>B</strong>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    appendHtmlToRichText(
                                      idx,
                                      localeTab === "ar"
                                        ? "<ul>\n  <li>النقطة الأولى</li>\n  <li>النقطة الثانية</li>\n</ul>"
                                        : "<ul>\n  <li>First bullet point</li>\n  <li>Second bullet point</li>\n</ul>"
                                    )
                                  }
                                  className="px-2 py-1 rounded-md bg-secondary border border-outline-variant hover:border-primary text-[10px] font-semibold text-on-surface cursor-pointer"
                                >
                                  {isAr ? "+ قائمة نقطية" : "+ Bullet List"}
                                </button>
                              </div>
                            </div>

                            {/* Inline Hyperlink Builder Drawer */}
                            {inlineLinkTargetIdx === idx && (
                              <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/30 space-y-3 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-primary flex items-center gap-1 text-[11px]">
                                    <span className="material-symbols-outlined text-sm">link</span>
                                    {isAr
                                      ? "إضافة رابط نصي (Hyperlink) داخل الفقرة"
                                      : "Insert Hyperlink Inside Paragraph"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setInlineLinkTargetIdx(null)}
                                    className="text-on-surface-variant hover:text-on-surface text-[11px] cursor-pointer"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                      {isAr ? "النص الظاهر للرابط (Anchor Text)" : "Anchor Text (Visible Words)"}
                                    </label>
                                    <input
                                      type="text"
                                      value={inlineLinkText}
                                      onChange={(e) => setInlineLinkText(e.target.value)}
                                      placeholder={
                                        isAr
                                          ? "مثال: بوابات الجراجات الأوتوماتيكية"
                                          : "e.g. automatic barrier gates"
                                      }
                                      className="w-full bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                      {isAr ? "عنوان الرابط (URL)" : "Destination URL"}
                                    </label>
                                    <input
                                      type="text"
                                      value={inlineLinkUrl}
                                      onChange={(e) => setInlineLinkUrl(e.target.value)}
                                      placeholder="https://... or /en/products"
                                      className="w-full bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface font-mono"
                                      dir="ltr"
                                    />
                                  </div>
                                </div>
                                <div className="flex items-center justify-between pt-1">
                                  <label className="flex items-center gap-2 text-[11px] text-on-surface cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={inlineLinkNewTab}
                                      onChange={(e) => setInlineLinkNewTab(e.target.checked)}
                                      className="rounded border-outline-variant text-primary"
                                    />
                                    {isAr ? "فتح في تبويب جديد" : "Open link in a new tab"}
                                  </label>
                                  <button
                                    type="button"
                                    onClick={handleInsertInlineHyperlink}
                                    className="px-4 py-1.5 rounded-lg bg-primary text-white font-bold text-xs cursor-pointer hover:bg-primary-hover"
                                  >
                                    {isAr ? "إدراج الرابط الآن" : "Insert Link"}
                                  </button>
                                </div>
                              </div>
                            )}

                            <textarea
                              value={block.data?.html || ""}
                              onChange={(e) =>
                                updateBlockData(
                                  localeTab,
                                  idx,
                                  "html",
                                  e.target.value
                                )
                              }
                              rows={6}
                              className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                              dir={localeTab === "ar" ? "rtl" : "ltr"}
                            />
                          </div>
                        )}

                        {/* 3. IMAGE */}
                        {block.blockType === "image" && (
                          <div className="space-y-4">
                            <ImageUploadField
                              label={
                                isAr
                                  ? "رفع صورة داخل المقال (Inline Article Image)"
                                  : "Upload Inline Article Image"
                              }
                              value={block.data?.imageUrl || ""}
                              onChange={(url) =>
                                updateBlockData(
                                  localeTab,
                                  idx,
                                  "imageUrl",
                                  url
                                )
                              }
                              locale={locale}
                              aspectClass="aspect-video"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr
                                    ? "النص البديل للصورة (Alt Text)"
                                    : "Image Alt Text (SEO)"}
                                </label>
                                <input
                                  type="text"
                                  value={block.data?.alt || ""}
                                  onChange={(e) =>
                                    updateBlockData(
                                      localeTab,
                                      idx,
                                      "alt",
                                      e.target.value
                                    )
                                  }
                                  placeholder={
                                    isAr
                                      ? "وصف الصورة لمحركات البحث..."
                                      : "Describe the image for SEO & accessibility..."
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr
                                    ? "التعليق التوضيحي (Caption)"
                                    : "Image Caption (Optional)"}
                                </label>
                                <input
                                  type="text"
                                  value={block.data?.caption || ""}
                                  onChange={(e) =>
                                    updateBlockData(
                                      localeTab,
                                      idx,
                                      "caption",
                                      e.target.value
                                    )
                                  }
                                  placeholder={
                                    isAr
                                      ? "تعليق أسفل الصورة..."
                                      : "Caption displayed below image..."
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "حجم عرض الصورة" : "Display Width"}
                                </label>
                                <select
                                  value={block.data?.width || "normal"}
                                  onChange={(e) =>
                                    updateBlockData(
                                      localeTab,
                                      idx,
                                      "width",
                                      e.target.value
                                    )
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
                                >
                                  <option value="normal">
                                    {isAr
                                      ? "قياسي (Standard Content Width)"
                                      : "Normal (Content Width)"}
                                  </option>
                                  <option value="full">
                                    {isAr
                                      ? "عرض كامل (Full Bleed)"
                                      : "Full Width (Wide)"}
                                  </option>
                                </select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 4. STANDALONE HYPERLINK CARD / CTA BUTTON */}
                        {block.blockType === "link_card" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "عنوان الرابط / البطاقة" : "Link Title / Headline"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.title || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "title", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "الرابط المستهدف (URL)" : "Destination URL (Internal or External)"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.url || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "url", e.target.value)
                                }
                                placeholder="https://... or /en/products"
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-mono"
                                dir="ltr"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "وصف مختصر للرابط (اختياري)" : "Supporting Description (Optional)"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.description || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "description", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "نص الزر" : "Button Label"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.buttonText || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "buttonText", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "نوع الرابط لمحركات البحث" : "SEO Link Attribute"}
                                </label>
                                <select
                                  value={block.data?.relFollow || "dofollow"}
                                  onChange={(e) =>
                                    updateBlockData(localeTab, idx, "relFollow", e.target.value)
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-semibold"
                                >
                                  <option value="dofollow">Dofollow (Pass SEO Authority)</option>
                                  <option value="nofollow">Nofollow</option>
                                  <option value="sponsored">Sponsored</option>
                                </select>
                              </div>
                              <div className="flex items-end pb-2">
                                <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(block.data?.openInNewTab)}
                                    onChange={(e) =>
                                      updateBlockData(localeTab, idx, "openInNewTab", e.target.checked)
                                    }
                                    className="rounded border-outline-variant text-primary"
                                  />
                                  {isAr ? "فتح في تبويب جديد" : "New Tab"}
                                </label>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 5. SOCIAL MEDIA LINKS BLOCK */}
                        {block.blockType === "social_links" && (
                          <div className="space-y-3 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "عنوان قسم التواصل الاجتماعي" : "Social Section Heading"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.heading || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "heading", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div className="space-y-2">
                              {(block.data?.links || []).map((sLink: any, sIdx: number) => (
                                <div
                                  key={sIdx}
                                  className="p-3 rounded-xl bg-secondary/50 border border-outline-variant grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                                >
                                  <div className="sm:col-span-3">
                                    <select
                                      value={sLink.platform || "facebook"}
                                      onChange={(e) => {
                                        const next = [...(block.data?.links || [])];
                                        next[sIdx] = { ...next[sIdx], platform: e.target.value };
                                        updateBlockData(localeTab, idx, "links", next);
                                      }}
                                      className="w-full bg-white border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs font-semibold text-on-surface"
                                    >
                                      <option value="facebook">Facebook</option>
                                      <option value="instagram">Instagram</option>
                                      <option value="linkedin">LinkedIn</option>
                                      <option value="youtube">YouTube</option>
                                      <option value="tiktok">TikTok</option>
                                      <option value="x">X (Twitter)</option>
                                      <option value="whatsapp">WhatsApp</option>
                                      <option value="telegram">Telegram</option>
                                      <option value="website">Website / Link</option>
                                    </select>
                                  </div>
                                  <div className="sm:col-span-4">
                                    <input
                                      type="text"
                                      placeholder={isAr ? "الاسم الظاهر (مثال: صفحتنا على فيسبوك)" : "Label (e.g. Follow on LinkedIn)"}
                                      value={sLink.label || ""}
                                      onChange={(e) => {
                                        const next = [...(block.data?.links || [])];
                                        next[sIdx] = { ...next[sIdx], label: e.target.value };
                                        updateBlockData(localeTab, idx, "links", next);
                                      }}
                                      className="w-full bg-white border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface"
                                    />
                                  </div>
                                  <div className="sm:col-span-4">
                                    <input
                                      type="text"
                                      placeholder="https://..."
                                      value={sLink.url || ""}
                                      onChange={(e) => {
                                        const next = [...(block.data?.links || [])];
                                        next[sIdx] = { ...next[sIdx], url: e.target.value };
                                        updateBlockData(localeTab, idx, "links", next);
                                      }}
                                      className="w-full bg-white border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface font-mono"
                                      dir="ltr"
                                    />
                                  </div>
                                  <div className="sm:col-span-1 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...(block.data?.links || [])];
                                        next.splice(sIdx, 1);
                                        updateBlockData(localeTab, idx, "links", next);
                                      }}
                                      className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                                    >
                                      <span className="material-symbols-outlined text-sm">delete</span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const next = [
                                  ...(block.data?.links || []),
                                  {
                                    platform: "linkedin",
                                    label: isAr ? "تابعنا على لينكدإن" : "Follow us on LinkedIn",
                                    url: "https://linkedin.com/company/blackpointsec",
                                  },
                                ];
                                updateBlockData(localeTab, idx, "links", next);
                              }}
                              className="text-primary hover:underline font-bold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-sm">add</span>
                              {isAr ? "إضافة رابط منصة تواصل اجتماعي" : "Add Social Media Link"}
                            </button>
                          </div>
                        )}

                        {/* 6. CALLOUT / KEY TAKEAWAYS */}
                        {block.blockType === "callout" && (
                          <div className="space-y-3 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2">
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "عنوان الصندوق" : "Callout Box Title"}
                                </label>
                                <input
                                  type="text"
                                  value={block.data?.title || ""}
                                  onChange={(e) =>
                                    updateBlockData(localeTab, idx, "title", e.target.value)
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "النمط" : "Box Style"}
                                </label>
                                <select
                                  value={block.data?.variant || "tip"}
                                  onChange={(e) =>
                                    updateBlockData(localeTab, idx, "variant", e.target.value)
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-semibold"
                                >
                                  <option value="tip">Key Takeaways (Blue)</option>
                                  <option value="success">Pro Engineering Tip (Green)</option>
                                  <option value="warning">Important Security Notice (Amber)</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr
                                  ? "النقاط الرئيسية (كل سطر يمثل نقطة)"
                                  : "Key Points (One bullet point per line)"}
                              </label>
                              <textarea
                                rows={4}
                                value={(block.data?.points || []).join("\n")}
                                onChange={(e) =>
                                  updateBlockData(
                                    localeTab,
                                    idx,
                                    "points",
                                    e.target.value.split("\n")
                                  )
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                          </div>
                        )}

                        {/* 7. QUOTE / EXPERT TESTIMONIAL */}
                        {block.blockType === "quote" && (
                          <div className="space-y-3 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "نص الاقتباس" : "Quote Text"}
                              </label>
                              <textarea
                                rows={3}
                                value={block.data?.quote || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "quote", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "القائل / المصدر" : "Author / Source"}
                                </label>
                                <input
                                  type="text"
                                  value={block.data?.author || ""}
                                  onChange={(e) =>
                                    updateBlockData(localeTab, idx, "author", e.target.value)
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                  {isAr ? "المسمى الوظيفي / الصفة" : "Role / Title"}
                                </label>
                                <input
                                  type="text"
                                  value={block.data?.role || ""}
                                  onChange={(e) =>
                                    updateBlockData(localeTab, idx, "role", e.target.value)
                                  }
                                  className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 8. VIDEO EMBED */}
                        {block.blockType === "video" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "رابط فيديو يوتيوب أو فيميو" : "YouTube or Video URL"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.videoUrl || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "videoUrl", e.target.value)
                                }
                                placeholder="https://www.youtube.com/watch?v=..."
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-mono"
                                dir="ltr"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "عنوان الفيديو" : "Video Title"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.title || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "title", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                          </div>
                        )}

                        {/* 9. PRODUCT SPOTLIGHT */}
                        {block.blockType === "product_spotlight" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr
                                  ? "اختر منتجاً من الكتالوج لربطه داخل المقال"
                                  : "Select Catalog Product to Feature"}
                              </label>
                              <select
                                value={block.data?.productSlug || ""}
                                onChange={(e) => {
                                  const selected = products.find(
                                    (p) => p.slug === e.target.value
                                  );
                                  if (selected) {
                                    const updated = [...currentBlocks];
                                    updated[idx] = {
                                      ...updated[idx],
                                      data: {
                                        ...updated[idx].data,
                                        productSlug: selected.slug,
                                        productName:
                                          selected.translations?.[localeTab]?.name ||
                                          selected.translations?.en?.name ||
                                          selected.slug,
                                        productImage: selected.imageUrl || "",
                                        productPrice: `${(selected.salePrice || selected.price) / 100} EGP`,
                                      },
                                    };
                                    localeTab === "en"
                                      ? setBlocksEn(updated)
                                      : setBlocksAr(updated);
                                  } else {
                                    updateBlockData(
                                      localeTab,
                                      idx,
                                      "productSlug",
                                      e.target.value
                                    );
                                  }
                                }}
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-semibold"
                              >
                                <option value="">
                                  {isAr ? "-- اختر منتجاً --" : "-- Select Product --"}
                                </option>
                                {products.map((p) => (
                                  <option key={p.id} value={p.slug}>
                                    {p.translations?.[localeTab]?.name ||
                                      p.translations?.en?.name ||
                                      p.slug}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "اسم المنتج المعروض" : "Displayed Product Name"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.productName || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "productName", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "نص زر الإجراء" : "CTA Button Text"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.ctaText || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "ctaText", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                          </div>
                        )}

                        {/* 10. COMPARISON TABLE */}
                        {block.blockType === "table" && (
                          <div className="space-y-3 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr ? "عنوان الجدول" : "Table Caption / Title"}
                              </label>
                              <input
                                type="text"
                                value={block.data?.caption || ""}
                                onChange={(e) =>
                                  updateBlockData(localeTab, idx, "caption", e.target.value)
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr
                                  ? "عناوين الأعمدة (مفصولة بعلامة | )"
                                  : "Column Headers (separated by | )"}
                              </label>
                              <input
                                type="text"
                                value={(block.data?.headers || []).join(" | ")}
                                onChange={(e) =>
                                  updateBlockData(
                                    localeTab,
                                    idx,
                                    "headers",
                                    e.target.value.split("|").map((s) => s.trim())
                                  )
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-1">
                                {isAr
                                  ? "صفوف الجدول (كل سطر صف، والأعمدة مفصولة بـ | )"
                                  : "Table Rows (One row per line, columns separated by | )"}
                              </label>
                              <textarea
                                rows={4}
                                value={(block.data?.rows || [])
                                  .map((r: string[]) => r.join(" | "))
                                  .join("\n")}
                                onChange={(e) =>
                                  updateBlockData(
                                    localeTab,
                                    idx,
                                    "rows",
                                    e.target.value
                                      .split("\n")
                                      .map((line) => line.split("|").map((c) => c.trim()))
                                  )
                                }
                                className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface font-mono"
                              />
                            </div>
                          </div>
                        )}

                        {/* 11. FAQ ACCORDION */}
                        {block.blockType === "faq" && (
                          <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-on-surface-variant uppercase">
                              {t.blockFaqLabel ||
                                "FAQ Accordion Items (Automatically generates Google FAQPage Schema)"}
                            </label>
                            {(block.data?.items || []).map(
                              (faqItem: any, faqIdx: number) => (
                                <div
                                  key={faqIdx}
                                  className="p-3 border border-outline-variant rounded-lg bg-secondary/40 space-y-2"
                                >
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="font-bold text-primary">
                                      Q&A #{faqIdx + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedItems = [
                                          ...block.data.items,
                                        ];
                                        updatedItems.splice(faqIdx, 1);
                                        updateBlockData(
                                          localeTab,
                                          idx,
                                          "items",
                                          updatedItems
                                        );
                                      }}
                                      className="text-red-600 hover:underline cursor-pointer font-semibold"
                                    >
                                      {t.removeFaqItem || "Remove"}
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    placeholder={
                                      localeTab === "ar" ? "السؤال" : "Question"
                                    }
                                    value={faqItem.question || ""}
                                    onChange={(e) => {
                                      const updatedItems = [
                                        ...block.data.items,
                                      ];
                                      updatedItems[faqIdx].question =
                                        e.target.value;
                                      updateBlockData(
                                        localeTab,
                                        idx,
                                        "items",
                                        updatedItems
                                      );
                                    }}
                                    className="w-full bg-white border border-outline-variant rounded px-2.5 py-1.5 text-xs text-on-surface"
                                    dir={localeTab === "ar" ? "rtl" : "ltr"}
                                  />
                                  <textarea
                                    placeholder={
                                      localeTab === "ar" ? "الإجابة" : "Answer"
                                    }
                                    value={faqItem.answer || ""}
                                    onChange={(e) => {
                                      const updatedItems = [
                                        ...block.data.items,
                                      ];
                                      updatedItems[faqIdx].answer =
                                        e.target.value;
                                      updateBlockData(
                                        localeTab,
                                        idx,
                                        "items",
                                        updatedItems
                                      );
                                    }}
                                    rows={2}
                                    className="w-full bg-white border border-outline-variant rounded px-2.5 py-1.5 text-xs text-on-surface"
                                    dir={localeTab === "ar" ? "rtl" : "ltr"}
                                  />
                                </div>
                              )
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const items = block.data?.items || [];
                                updateBlockData(localeTab, idx, "items", [
                                  ...items,
                                  { question: "", answer: "" },
                                ]);
                              }}
                              className="text-primary hover:underline font-semibold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-sm">
                                add
                              </span>
                              {t.addFaqItem || "Add FAQ Item"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Block Toolbar */}
                <div className="border-2 border-dashed border-outline-variant p-5 rounded-2xl bg-white flex flex-col items-center justify-center text-center">
                  <span className="text-xs text-on-surface font-bold mb-1">
                    {isAr
                      ? "إضافة بلوك محتوى جديد للمقال (لتحسين تجربة القارئ وتصدر نتائج البحث)"
                      : "Add Content Block to Article (Rich SEO & Engagement Blocks)"}
                  </span>
                  <span className="text-[11px] text-on-surface-variant mb-4">
                    {isAr
                      ? "يمكنك إضافة روابط داخل الفقرات، أو روابط مستقلة، أو منصات تواصل اجتماعي، أو منتجات، أو جداول مقارنة"
                      : "Insert headings, paragraphs with inline links, standalone hyperlink cards, social media links, product cards, tables, or FAQs"}
                  </span>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[
                      {
                        key: "heading",
                        icon: "title",
                        label: isAr ? "عنوان فرعي (H2/H3)" : "Heading (H2/H3)",
                      },
                      {
                        key: "rich_text",
                        icon: "notes",
                        label: isAr
                          ? "فقرة نصية + رابط نصي"
                          : "Paragraph + Inline Link",
                      },
                      {
                        key: "link_card",
                        icon: "link",
                        label: isAr
                          ? "رابط مستقل / زر توجيه"
                          : "Standalone Hyperlink / CTA",
                      },
                      {
                        key: "social_links",
                        icon: "share",
                        label: isAr
                          ? "روابط تواصل اجتماعي"
                          : "Social Media Links",
                      },
                      {
                        key: "image",
                        icon: "add_photo_alternate",
                        label: isAr ? "صورة داخل المقال" : "Inline Image",
                      },
                      {
                        key: "callout",
                        icon: "lightbulb",
                        label: isAr
                          ? "نقاط رئيسية / تنبيه"
                          : "Key Takeaways Box",
                      },
                      {
                        key: "product_spotlight",
                        icon: "inventory_2",
                        label: isAr ? "بطاقة منتج" : "Product Spotlight",
                      },
                      {
                        key: "table",
                        icon: "table_chart",
                        label: isAr ? "جدول مقارنة" : "Comparison Table",
                      },
                      {
                        key: "quote",
                        icon: "format_quote",
                        label: isAr ? "اقتباس" : "Expert Quote",
                      },
                      {
                        key: "video",
                        icon: "smart_display",
                        label: isAr ? "فيديو يوتيوب" : "Video Embed",
                      },
                      {
                        key: "faq",
                        icon: "quiz",
                        label: isAr ? "أسئلة شائعة (FAQ Schema)" : "FAQ Accordion",
                      },
                    ].map((b) => (
                      <button
                        key={b.key}
                        type="button"
                        onClick={() => addBlock(localeTab, b.key)}
                        className="bg-secondary hover:bg-primary hover:text-white border border-outline-variant text-xs font-semibold text-on-surface px-3.5 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {b.icon}
                        </span>
                        + {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: SEO Metadata & Live Google SERP Preview */}
          {activeTab === "seo" && (
            <div className="border border-outline-variant bg-white p-6 rounded-2xl space-y-6 shadow-xs">
              <div>
                <h3 className="font-headline font-bold text-sm text-on-surface">
                  {t.seoMetaFieldsTitle || "SEO Metadata & Google Search Preview"} (
                  {localeTab.toUpperCase()})
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">
                  {t.seoMetaFieldsSubtitleBlog ||
                    "Configure search engine titles, descriptions, and normalized focus keywords for this article."}
                </p>
              </div>

              {/* Live Google SERP Snippet Preview */}
              <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-outline-variant space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                  {isAr
                    ? "معاينة حية لظهور المقال في بحث جوجل (Google Search Preview)"
                    : "Live Google Search Result Preview (SERP Snippet)"}
                </span>
                <div className="bg-white p-4 rounded-xl border border-outline-variant/80 shadow-2xs space-y-1">
                  <div className="text-xs text-[#202124] flex items-center gap-1.5 font-sans" dir="ltr">
                    <span className="w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
                      B
                    </span>
                    <span>https://blackpointsec.com</span>
                    <span className="text-[#5f6368]">› {localeTab} › blog › {slug || "post"}</span>
                  </div>
                  <h4 className="text-lg text-[#1a0dab] font-medium hover:underline cursor-pointer line-clamp-1 font-sans">
                    {currentSeo.metaTitle ||
                      `${currentTitle || "Article Title"} | Black Point Security`}
                  </h4>
                  <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed font-sans">
                    {currentSeo.metaDescription ||
                      currentExcerpt ||
                      (isAr
                        ? "اكتب وصف الميتا هنا لكي يظهر في نتائج بحث جوجل ويجذب الزوار للنقر على المقال..."
                        : "Write a compelling meta description so Google displays a rich summary in search results...")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.metaTitleLabel}
                  </label>
                  <input
                    type="text"
                    value={currentSeo.metaTitle || ""}
                    onChange={(e) =>
                      setCurrentSeo({
                        ...currentSeo,
                        metaTitle: e.target.value,
                      })
                    }
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.metaDescriptionLabel}
                  </label>
                  <textarea
                    value={currentSeo.metaDescription || ""}
                    onChange={(e) =>
                      setCurrentSeo({
                        ...currentSeo,
                        metaDescription: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <FocusKeywordsInput
                    label={
                      isAr
                        ? "الكلمات المفتاحية للسيو (Focus Keywords)"
                        : "Focus Keywords (SEO Tags)"
                    }
                    value={
                      currentSeo.focusKeywords || currentSeo.focusKeyword || ""
                    }
                    onChange={(serialized, tags) =>
                      setCurrentSeo({
                        ...currentSeo,
                        focusKeyword: serialized,
                        focusKeywords: tags,
                      })
                    }
                    locale={locale}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.canonicalUrlLabel}
                  </label>
                  <input
                    type="text"
                    value={currentSeo.canonicalUrl || ""}
                    onChange={(e) =>
                      setCurrentSeo({
                        ...currentSeo,
                        canonicalUrl: e.target.value,
                      })
                    }
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.robotsPolicyLabel}
                  </label>
                  <input
                    type="text"
                    value={currentSeo.robots || "index, follow"}
                    onChange={(e) =>
                      setCurrentSeo({ ...currentSeo, robots: e.target.value })
                    }
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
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
