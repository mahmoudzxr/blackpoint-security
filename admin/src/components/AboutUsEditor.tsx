"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, API_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

const DEFAULT_ABOUT_CONFIG = {
  heroTitleEn: "Securing What Matters Most.",
  heroTitleAr: "نؤمّن ما يهمك أولاً.",
  heroSubtitleEn:
    "Black Point Security provides integrated electronic security systems, access control, gate automation, and smart surveillance solutions tailored for residential, commercial, and industrial facilities across Egypt.",
  heroSubtitleAr:
    "تقدم بلاك بوينت للأنظمة الأمنية حلولاً متكاملة لأنظمة التيار الخفيف، التحكم في الدخول، البوابات الإلكترونية، وأنظمة المراقبة الذكية للمنشآت السكنية والتجارية والصناعية في مصر.",
  whoWeAreTitleEn: "Who We Are",
  whoWeAreTitleAr: "من نحن",
  whoWeAreBodyEn:
    "Black Point Security is an Egyptian security technology and solutions provider specializing in access control systems, automatic barriers, pedestrian turnstiles, CCTV surveillance, and integrated facility protection.\n\nWe combine reliable hardware from globally recognized manufacturers with dedicated technical consultation, installation support, and responsive after-sales service.",
  whoWeAreBodyAr:
    "بلاك بوينت للأنظمة الأمنية هي شركة متخصصة في تكنولوجيا وحلول الأنظمة الأمنية والتيار الخفيف في مصر، نركز على أنظمة التحكم في الدخول، البوابات الأوتوماتيكية ومصدات السيارات، بوابات الأفراد، وكاميرات المراقبة الاحترافية.\n\nنجمع بين المعدات المعتمدة من كبرى العلامات التجارية العالمية وبين الاستشارات الفنية الدقيقة وخدمات التركيب والدعم الفني المستمر.",
  phones: ["01036450491", "01202799880", "01036451684"],
  email: "info@blackpointsec.com",
  whatsapp: "201202799880",
  addressEn: "Fifth Settlement, New Cairo, Cairo, Egypt",
  addressAr: "التجمع الخامس، القاهرة الجديدة، القاهرة، مصر",
  workingHoursEn: "Sunday – Thursday: 9:00 AM – 6:00 PM",
  workingHoursAr: "الأحد – الخميس: 9:00 صباحاً – 6:00 مساءً",
  mapUrl: "https://maps.google.com/?q=Fifth+Settlement,+New+Cairo,+Egypt",
};

export default function AboutUsEditor() {
  const { locale } = useLanguage();
  const [config, setConfig] = useState(DEFAULT_ABOUT_CONFIG);
  const [phonesInput, setPhonesInput] = useState(DEFAULT_ABOUT_CONFIG.phones.join(", "));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const res = await adminFetch(`${API_BASE_URL}/v1/settings`);
        if (res.ok) {
          const body = await res.json();
          const data = body.data ?? body;
          if (data?.about_us_config) {
            const parsedConfig =
              typeof data.about_us_config === "string"
                ? JSON.parse(data.about_us_config)
                : data.about_us_config;
            const merged = { ...DEFAULT_ABOUT_CONFIG, ...parsedConfig };
            setConfig(merged);
            if (Array.isArray(merged.phones)) {
              setPhonesInput(merged.phones.join(", "));
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch about_us_config", err);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const phones = phonesInput
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const nextConfig = { ...config, phones };

      const res = await adminFetch(`${API_BASE_URL}/v1/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          about_us_config: nextConfig,
        }),
      });

      if (res.ok) {
        alert(
          locale === "ar"
            ? "تم حفظ محتوى صفحة من نحن وبيانات التواصل بنجاح."
            : "About Us & Contact settings saved successfully."
        );
      } else {
        alert(locale === "ar" ? "فشل حفظ الإعدادات." : "Failed to save settings.");
      }
    } catch {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error connecting to API.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-on-surface-variant">
        {locale === "ar" ? "جاري تحميل إعدادات صفحة من نحن..." : "Loading About Us configuration..."}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <div>
          <h2 className="text-xl font-bold font-headline text-on-surface">
            {locale === "ar" ? "إدارة صفحة من نحن وبيانات التواصل" : "About Us & Contact Information Editor"}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {locale === "ar"
              ? "تحكم في النصوص التعريفية للشركة وأرقام الهواتف والعنوان المعروض في صفحة من نحن والفوتر."
              : "Manage company introduction copy and verified contact details displayed on the About Us page."}
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors cursor-pointer shadow-sm"
        >
          {saving
            ? locale === "ar"
              ? "جاري الحفظ..."
              : "Saving..."
            : locale === "ar"
            ? "حفظ التغييرات"
            : "Save Changes"}
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 space-y-4 shadow-sm">
        <h3 className="text-sm font-bold text-on-surface border-b border-outline-variant pb-2">
          {locale === "ar" ? "القسم الرئيسي (Hero Banner)" : "Section A — Hero Banner"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Hero Headline (EN)
            </label>
            <input
              type="text"
              value={config.heroTitleEn}
              onChange={(e) => setConfig({ ...config, heroTitleEn: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
              عنوان البانر الرئيسي (AR)
            </label>
            <input
              type="text"
              value={config.heroTitleAr}
              onChange={(e) => setConfig({ ...config, heroTitleAr: e.target.value })}
              dir="rtl"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface text-right"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Hero Supporting Text (EN)
            </label>
            <textarea
              rows={3}
              value={config.heroSubtitleEn}
              onChange={(e) => setConfig({ ...config, heroSubtitleEn: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
              النص التعريفي المختصر (AR)
            </label>
            <textarea
              rows={3}
              value={config.heroSubtitleAr}
              onChange={(e) => setConfig({ ...config, heroSubtitleAr: e.target.value })}
              dir="rtl"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface text-right"
            />
          </div>
        </div>
      </div>

      {/* Who We Are */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 space-y-4 shadow-sm">
        <h3 className="text-sm font-bold text-on-surface border-b border-outline-variant pb-2">
          {locale === "ar" ? "قسم من نحن (Who We Are)" : "Section B — Who We Are"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Company Introduction (EN)
            </label>
            <textarea
              rows={6}
              value={config.whoWeAreBodyEn}
              onChange={(e) => setConfig({ ...config, whoWeAreBodyEn: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
              نبذة عن الشركة (AR)
            </label>
            <textarea
              rows={6}
              value={config.whoWeAreBodyAr}
              onChange={(e) => setConfig({ ...config, whoWeAreBodyAr: e.target.value })}
              dir="rtl"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface text-right"
            />
          </div>
        </div>
      </div>

      {/* Verified Contact Info */}
      <div className="bg-white border border-outline-variant rounded-2xl p-6 space-y-4 shadow-sm">
        <h3 className="text-sm font-bold text-on-surface border-b border-outline-variant pb-2">
          {locale === "ar"
            ? "بيانات الاتصال المحفوظة (Section H — Contact Us)"
            : "Section H — Verified Contact Information"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Phone Numbers (Comma separated)
            </label>
            <input
              type="text"
              value={phonesInput}
              onChange={(e) => setPhonesInput(e.target.value)}
              dir="ltr"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface font-mono"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Official Email Address
            </label>
            <input
              type="email"
              value={config.email}
              onChange={(e) => setConfig({ ...config, email: e.target.value })}
              dir="ltr"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface font-mono"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              WhatsApp Number (International format without +)
            </label>
            <input
              type="text"
              value={config.whatsapp}
              onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
              dir="ltr"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface font-mono"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Google Maps Link
            </label>
            <input
              type="text"
              value={config.mapUrl}
              onChange={(e) => setConfig({ ...config, mapUrl: e.target.value })}
              dir="ltr"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface font-mono"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1">
              Physical Address (EN)
            </label>
            <input
              type="text"
              value={config.addressEn}
              onChange={(e) => setConfig({ ...config, addressEn: e.target.value })}
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface"
            />
          </div>
          <div>
            <label className="block font-bold uppercase text-on-surface-variant mb-1 text-right">
              العنوان الفعلي (AR)
            </label>
            <input
              type="text"
              value={config.addressAr}
              onChange={(e) => setConfig({ ...config, addressAr: e.target.value })}
              dir="rtl"
              className="w-full bg-secondary border border-outline-variant rounded-lg px-3.5 py-2 text-xs text-on-surface text-right"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

