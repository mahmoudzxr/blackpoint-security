"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, API_BASE_URL, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import FocusKeywordsInput from "./FocusKeywordsInput";

interface SeoSearchConsoleConfig {
  googleSiteVerification: string;
  bingSiteVerification: string;
  googleAnalyticsId: string;
  googleTagManagerId: string;
  canonicalDomain: string;
  defaultRobots: string;
  siteTitleEn: string;
  siteTitleAr: string;
  brandSuffixEn: string;
  brandSuffixAr: string;
  siteDescriptionEn: string;
  siteDescriptionAr: string;
  globalKeywordsEn: string;
  globalKeywordsAr: string;
  businessPhone: string;
  businessEmail: string;
  businessAddress: string;
  facebookUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

const DEFAULT_SEO_CONFIG: SeoSearchConsoleConfig = {
  googleSiteVerification: "",
  bingSiteVerification: "",
  googleAnalyticsId: "",
  googleTagManagerId: "",
  canonicalDomain: "https://blackpointsec.com",
  defaultRobots: "index, follow, max-image-preview:large, max-snippet:-1",
  siteTitleEn:
    "Black Point Security | Automatic Barriers, Access Control & CCTV Solutions in Egypt",
  siteTitleAr:
    "بلاك بوينت للأنظمة الأمنية | بوابات الجراجات والتحكم بالدخول وكاميرات المراقبة في مصر",
  brandSuffixEn: "Black Point Security",
  brandSuffixAr: "بلاك بوينت للأنظمة الأمنية",
  siteDescriptionEn:
    "Enterprise security technology provider in Egypt specializing in automatic parking barriers, turnstile gates, biometric access control, and 4K IP CCTV surveillance.",
  siteDescriptionAr:
    "بلاك بوينت للأنظمة الأمنية تقدم بوابات الجراجات الأوتوماتيكية، بوابات عبور الأفراد، أجهزة البصمة والتحكم في الدخول، وكاميرات المراقبة الذكية في مصر مع التركيب والضمان.",
  globalKeywordsEn:
    "automatic barrier gate egypt, access control systems, turnstile gates, cctv surveillance, zkteco egypt, hikvision, dahua, black point security",
  globalKeywordsAr:
    "بوابات جراجات, بوابات الكترونية, التحكم في الدخول, كاميرات مراقبة, بوابات أفراد, بلاك بوينت",
  businessPhone: "+201036450491",
  businessEmail: "info@blackpointsec.com",
  businessAddress: "Fifth Settlement, New Cairo, Cairo, Egypt",
  facebookUrl: "",
  linkedinUrl: "",
  instagramUrl: "",
  youtubeUrl: "",
};

export default function SeoCenterManager() {
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  const [config, setConfig] = useState<SeoSearchConsoleConfig>(DEFAULT_SEO_CONFIG);
  const [sitemapUrls, setSitemapUrls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsRes, sitemapRes] = await Promise.all([
        fetch(`${API_BASE_URL}/v1/settings`).catch(() => null),
        fetch(`${API_BASE_URL}/v1/sitemap`).catch(() => null),
      ]);

      if (settingsRes?.ok) {
        const body = await settingsRes.json();
        const data = body?.data ?? body ?? {};
        if (data?.seo_search_console_config) {
          const parsed =
            typeof data.seo_search_console_config === "string"
              ? JSON.parse(data.seo_search_console_config)
              : data.seo_search_console_config;
          setConfig((prev) => ({ ...prev, ...parsed }));
        }
      }

      if (sitemapRes?.ok) {
        const sBody = await sitemapRes.json();
        const list = sBody?.data ?? sBody ?? [];
        if (Array.isArray(list)) setSitemapUrls(list);
      }
    } catch (e) {
      console.error("Failed loading SEO Center data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      // Also keep storefront_url setting synced for robots.txt Sitemap directive
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/settings`, {
        method: "PATCH",
        body: JSON.stringify({
          seo_search_console_config: config,
          storefront_url: config.canonicalDomain || "https://blackpointsec.com",
        }),
      });
      if (res.ok) {
        alert(
          isAr
            ? "تم حفظ إعدادات Google Search Console ومحركات البحث بنجاح!"
            : "Google Search Console & SEO settings saved successfully!"
        );
      } else {
        alert(isAr ? "تعذر حفظ الإعدادات." : "Failed to save SEO settings.");
      }
    } catch {
      alert(isAr ? "خطأ في الاتصال بالخادم." : "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const fullSitemapUrl = `${config.canonicalDomain || STOREFRONT_BASE_URL}/sitemap.xml`;

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-on-surface-variant">
        {isAr ? "جاري تحميل مركز التحكم في جوجل والسيو..." : "Loading Google Search Console & SEO Control Center..."}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8" dir={isAr ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-outline-variant">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <span className="material-symbols-outlined text-sm">travel_explore</span>
            {isAr ? "الظهور في نتائج البحث الأولى" : "Search Engine Visibility & Indexing"}
          </span>
          <h2 className="text-2xl font-bold font-headline text-on-surface">
            {isAr
              ? "مركز التحكم في Google Search Console والسيو الشامل"
              : "Google Search Console & Global SEO Control Center"}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {isAr
              ? "اربط موقعك بـ Google Search Console، وتحكم في كود التحقق، خريطة الموقع XML، الكلمات المفتاحية، والبيانات المنظمة (Schema.org) للظهور في صدارة بحث جوجل."
              : "Verify domain ownership with Google Search Console, manage XML sitemaps, configure Google Analytics 4, and control default search titles, keywords, and Schema.org structured data."}
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-xs cursor-pointer transition-colors shrink-0 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-base">save</span>
          <span>
            {saving
              ? isAr
                ? "جاري الحفظ..."
                : "Saving..."
              : isAr
                ? "حفظ جميع إعدادات جوجل والسيو"
                : "Save SEO & Google Settings"}
          </span>
        </button>
      </div>

      {/* Top Quick Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-outline-variant shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              {isAr ? "خريطة الموقع (XML Sitemap)" : "Dynamic XML Sitemap"}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              {sitemapUrls.length} {isAr ? "رابط مفهرس" : "Indexed URLs"}
            </span>
          </div>
          <p className="text-[11px] text-on-surface-variant font-mono truncate" dir="ltr">
            {fullSitemapUrl}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(fullSitemapUrl);
                setCopiedSitemap(true);
                setTimeout(() => setCopiedSitemap(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-primary hover:text-white text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
            >
              {copiedSitemap
                ? isAr
                  ? "✓ تم نسخ الرابط"
                  : "✓ Copied URL"
                : isAr
                  ? "نسخ رابط الخريطة لـ Search Console"
                  : "Copy Sitemap URL"}
            </button>
            <a
              href={`${STOREFRONT_BASE_URL}/sitemap.xml`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary text-primary text-[11px] font-semibold"
            >
              {isAr ? "فتح" : "Open XML"}
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-outline-variant shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              {isAr ? "تحقق ملكية Google Search Console" : "Google Search Console Verification"}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${config.googleSiteVerification
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
            >
              {config.googleSiteVerification
                ? isAr
                  ? "مُفعّل"
                  : "Verified Tag Active"
                : isAr
                  ? "بانتظار الكود"
                  : "Ready for Code"}
            </span>
          </div>
          <p className="text-[11px] text-on-surface-variant">
            {isAr
              ? "يتم حقن وسم google-site-verification تلقائياً في ترويسة الموقع بالكامل."
              : "Automatically injects <meta name=\"google-site-verification\"> into the storefront <head>."}
          </p>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline pt-1"
          >
            <span>{isAr ? "فتح لوحة Google Search Console" : "Open Google Search Console"}</span>
            <span className="material-symbols-outlined text-xs">open_in_new</span>
          </a>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-outline-variant shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              {isAr ? "البيانات المنظمة (Rich Results Schema)" : "Google Rich Results (JSON-LD)"}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              {isAr ? "نشط 100%" : "Active"}
            </span>
          </div>
          <p className="text-[11px] text-on-surface-variant">
            {isAr
              ? "مُفعّل للمنتجات (الأسعار والتوفر)، المقالات، الأسئلة الشائعة (FAQ)، ومسارات التنقل."
              : "Active across Products (Price & Stock), Articles, FAQ Accordions, Breadcrumbs & LocalBusiness."}
          </p>
          <a
            href="https://search.google.com/test/rich-results"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline pt-1"
          >
            <span>{isAr ? "اختبار النتائج الغنية في جوجل" : "Test with Google Rich Results Tool"}</span>
            <span className="material-symbols-outlined text-xs">open_in_new</span>
          </a>
        </div>
      </div>

      {/* SECTION 1: GOOGLE SEARCH CONSOLE & ANALYTICS VERIFICATION */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-xs space-y-5">
        <div className="border-b border-outline-variant pb-3">
          <h3 className="text-sm font-bold font-headline text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">verified</span>
            {isAr
              ? "1. ربط Google Search Console و Google Analytics"
              : "1. Google Search Console Verification & Analytics"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {isAr
              ? "الصق كود التحقق من ملكية الموقع (HTML Tag) من Google Search Console أو الرقم التعريفي لـ Google Analytics 4."
              : "Paste either the verification code or the full <meta name=\"google-site-verification\" ... /> tag from Google Search Console."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr
                ? "كود التحقق من Google Search Console (google-site-verification)"
                : "Google Search Console Verification Code / Meta Tag"}
            </label>
            <input
              type="text"
              value={config.googleSiteVerification}
              onChange={(e) =>
                setConfig({ ...config, googleSiteVerification: e.target.value })
              }
              placeholder='e.g. AbCdEf123456... or <meta name="google-site-verification" content="..." />'
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-mono focus:border-primary focus:outline-none"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr
                ? "كود التحقق من محرك بحث Bing (Bing Webmaster Tools)"
                : "Bing Webmaster Verification Code (msvalidate.01)"}
            </label>
            <input
              type="text"
              value={config.bingSiteVerification}
              onChange={(e) =>
                setConfig({ ...config, bingSiteVerification: e.target.value })
              }
              placeholder="e.g. 1234567890ABCDEF..."
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-mono focus:border-primary focus:outline-none"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr
                ? "معرّف قياس Google Analytics 4 (Measurement ID)"
                : "Google Analytics 4 Measurement ID (GA4)"}
            </label>
            <input
              type="text"
              value={config.googleAnalyticsId}
              onChange={(e) =>
                setConfig({ ...config, googleAnalyticsId: e.target.value })
              }
              placeholder="G-XXXXXXXXXX"
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-mono focus:border-primary focus:outline-none"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr
                ? "معرّف Google Tag Manager (GTM ID)"
                : "Google Tag Manager Container ID (Optional)"}
            </label>
            <input
              type="text"
              value={config.googleTagManagerId}
              onChange={(e) =>
                setConfig({ ...config, googleTagManagerId: e.target.value })
              }
              placeholder="GTM-XXXXXXX"
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-mono focus:border-primary focus:outline-none"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr
                ? "النطاق الأساسي للموقع (Canonical Production Domain)"
                : "Primary Canonical Website Domain"}
            </label>
            <input
              type="text"
              value={config.canonicalDomain}
              onChange={(e) =>
                setConfig({ ...config, canonicalDomain: e.target.value })
              }
              placeholder="https://blackpointsec.com"
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-mono focus:border-primary focus:outline-none"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              {isAr ? "توجيهات الفهرسة الافتراضية لعناكب جوجل" : "Default Googlebot Indexing Directive"}
            </label>
            <select
              value={config.defaultRobots}
              onChange={(e) =>
                setConfig({ ...config, defaultRobots: e.target.value })
              }
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface font-semibold focus:border-primary focus:outline-none"
              dir="ltr"
            >
              <option value="index, follow, max-image-preview:large, max-snippet:-1">
                index, follow, max-image-preview:large (Recommended for Top Ranking)
              </option>
              <option value="index, follow">index, follow (Standard)</option>
              <option value="noindex, nofollow">noindex, nofollow (Maintenance Mode)</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 2: GLOBAL SEARCH APPEARANCE (HOMEPAGE & DEFAULT META) */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-xs space-y-5">
        <div className="border-b border-outline-variant pb-3">
          <h3 className="text-sm font-bold font-headline text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">search</span>
            {isAr
              ? "2. إعدادات ظهور الموقع في بحث جوجل (العنوان، الوصف، والكلمات المفتاحية)"
              : "2. Global Google Search Appearance (Titles, Descriptions & Focus Keywords)"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {isAr
              ? "تحكم في كيفية ظهور الصفحة الرئيسية للموقع باللغتين العربية والإنجليزية في نتائج بحث جوجل."
              : "Control how Black Point Security appears on Google Search in both English and Arabic."}
          </p>
        </div>

        {/* Live Dual SERP Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-outline-variant space-y-1" dir="ltr">
            <span className="text-[10px] font-bold uppercase text-primary">
              Google Search Preview (English)
            </span>
            <div className="text-xs text-[#202124]">https://blackpointsec.com › en</div>
            <div className="text-base text-[#1a0dab] font-medium line-clamp-1">
              {config.siteTitleEn}
            </div>
            <div className="text-xs text-[#4d5156] line-clamp-2">
              {config.siteDescriptionEn}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-outline-variant space-y-1" dir="rtl">
            <span className="text-[10px] font-bold uppercase text-primary">
              معاينة نتائج بحث جوجل (العربية)
            </span>
            <div className="text-xs text-[#202124]" dir="ltr">
              https://blackpointsec.com › ar
            </div>
            <div className="text-base text-[#1a0dab] font-medium line-clamp-1">
              {config.siteTitleAr}
            </div>
            <div className="text-xs text-[#4d5156] line-clamp-2">
              {config.siteDescriptionAr}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              Default Website Title (English)
            </label>
            <input
              type="text"
              value={config.siteTitleEn}
              onChange={(e) => setConfig({ ...config, siteTitleEn: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              عنوان الموقع الرئيسي في جوجل (العربية)
            </label>
            <input
              type="text"
              value={config.siteTitleAr}
              onChange={(e) => setConfig({ ...config, siteTitleAr: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface"
              dir="rtl"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              Default Meta Description (English)
            </label>
            <textarea
              rows={3}
              value={config.siteDescriptionEn}
              onChange={(e) =>
                setConfig({ ...config, siteDescriptionEn: e.target.value })
              }
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
              الوصف التعريفي للموقع في جوجل (العربية)
            </label>
            <textarea
              rows={3}
              value={config.siteDescriptionAr}
              onChange={(e) =>
                setConfig({ ...config, siteDescriptionAr: e.target.value })
              }
              className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface"
              dir="rtl"
            />
          </div>

          <div>
            <FocusKeywordsInput
              label="Global Website Focus Keywords (English)"
              value={config.globalKeywordsEn}
              onChange={(serialized) =>
                setConfig({ ...config, globalKeywordsEn: serialized })
              }
              locale="en"
            />
          </div>

          <div>
            <FocusKeywordsInput
              label="الكلمات المفتاحية العامة للموقع (العربية)"
              value={config.globalKeywordsAr}
              onChange={(serialized) =>
                setConfig({ ...config, globalKeywordsAr: serialized })
              }
              locale="ar"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: GOOGLE KNOWLEDGE PANEL & LOCAL BUSINESS SCHEMA */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-xs space-y-5">
        <div className="border-b border-outline-variant pb-3">
          <h3 className="text-sm font-bold font-headline text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">business</span>
            {isAr
              ? "3. بيانات الشركة والمنصات الاجتماعية لبطاقة تعريف جوجل (Google Knowledge Graph)"
              : "3. Google Knowledge Graph & LocalBusiness Schema Profiles"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {isAr
              ? "تساعد هذه الروابط جوجل على ربط موقعك بحساباتك الرسمية على منصات التواصل الاجتماعي وإظهار بيانات التواصل في نتائج البحث."
              : "Connecting your official social profiles and contact details helps Google display your company Knowledge Panel in search results."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              {isAr ? "رقم الهاتف الرسمي" : "Primary Business Phone"}
            </label>
            <input
              type="text"
              value={config.businessPhone}
              onChange={(e) => setConfig({ ...config, businessPhone: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface font-mono"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              {isAr ? "البريد الإلكتروني الرسمي" : "Official Business Email"}
            </label>
            <input
              type="text"
              value={config.businessEmail}
              onChange={(e) => setConfig({ ...config, businessEmail: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface font-mono"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              {isAr ? "عنوان المقر" : "Headquarters Address"}
            </label>
            <input
              type="text"
              value={config.businessAddress}
              onChange={(e) =>
                setConfig({ ...config, businessAddress: e.target.value })
              }
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              Facebook Page URL
            </label>
            <input
              type="text"
              value={config.facebookUrl}
              onChange={(e) => setConfig({ ...config, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface font-mono"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              LinkedIn Company URL
            </label>
            <input
              type="text"
              value={config.linkedinUrl}
              onChange={(e) => setConfig({ ...config, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/company/..."
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface font-mono"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
              YouTube / Instagram URL
            </label>
            <input
              type="text"
              value={config.youtubeUrl}
              onChange={(e) => setConfig({ ...config, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/..."
              className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface font-mono"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* SECTION 4: STEP-BY-STEP GOOGLE SEARCH CONSOLE SUBMISSION GUIDE */}
      <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#172033] font-headline">
          <span className="material-symbols-outlined text-[#0284C7]">help_clinic</span>
          <span>
            {isAr
              ? "خطوات تفعيل الموقع في Google Search Console في دقيقتين:"
              : "How to Connect Your Site to Google Search Console in 2 Minutes:"}
          </span>
        </div>
        <ol className="list-decimal ps-5 space-y-2 text-xs text-[#334155]">
          <li>
            {isAr ? (
              <>
                افتح{" "}
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0284C7] font-bold underline"
                >
                  Google Search Console
                </a>{" "}
                واختر إضافة موقع (URL Prefix) وأدخل رابط موقعك:{" "}
                <code className="bg-white px-2 py-0.5 rounded border">
                  {config.canonicalDomain || "https://blackpointsec.com"}
                </code>
              </>
            ) : (
              <>
                Open{" "}
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0284C7] font-bold underline"
                >
                  Google Search Console
                </a>
                , select <strong>URL Prefix</strong>, and enter{" "}
                <code className="bg-white px-2 py-0.5 rounded border">
                  {config.canonicalDomain || "https://blackpointsec.com"}
                </code>
                .
              </>
            )}
          </li>
          <li>
            {isAr
              ? "اختر طريقة التحقق عبر وسم HTML (HTML Tag)، وانسخ الكود والصقه في الحقل الأول أعلى هذه الصفحة ثم اضغط حفظ."
              : "Choose the 'HTML tag' verification method, paste the code into Field #1 at the top of this page, and click Save."}
          </li>
          <li>
            {isAr ? (
              <>
                من القائمة الجانبية في Google Search Console، افتح قسم{" "}
                <strong>Sitemaps (ملفات Sitemap)</strong> وأضف الرابط:{" "}
                <code className="bg-white px-2 py-0.5 rounded border">sitemap.xml</code>{" "}
                ليقوم جوجل بفهرسة جميع منتجاتك ومقالاتك وصفحاتك تلقائياً باللغتين العربية والإنجليزية.
              </>
            ) : (
              <>
                In Google Search Console, go to <strong>Sitemaps</strong> in the left sidebar and submit{" "}
                <code className="bg-white px-2 py-0.5 rounded border">sitemap.xml</code>{" "}
                so Google automatically crawls all English & Arabic products, categories, brands, and blog articles.
              </>
            )}
          </li>
        </ol>
      </div>
    </form>
  );
}

