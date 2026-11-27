"use client";

import React, { useState, useEffect, useRef } from "react";
import { adminFetch, API_BASE_URL, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface Hotspot {
  id: string;
  title: string;
  titleAr: string;
  desc: string;
  descAr: string;
  x: string;
  y: string;
}

export default function HomepageEditor() {
  const { locale, t } = useLanguage();

  const getHeroImageSrc = (img: string) => {
    if (!img) return "";
    if (img.startsWith("http")) return img;
    if (img.startsWith("/uploads")) return `${API_BASE_URL}${img}`;
    return `${STOREFRONT_BASE_URL}${img}`;
  };

  const getShowroomImageSrc = (img: string) => {
    if (!img) return `${STOREFRONT_BASE_URL}/facility-map.png`;
    if (img.startsWith("http")) return img;
    if (img.startsWith("/uploads")) return `${API_BASE_URL}${img}`;
    return `${STOREFRONT_BASE_URL}${img}`;
  };
  const [heroImage, setHeroImage] = useState("");
  const [showroomImage, setShowroomImage] = useState("");
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload states
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingShowroom, setUploadingShowroom] = useState(false);

  // Hotspot Form States
  const [showHotspotForm, setShowHotspotForm] = useState(false);
  const [isEditingHotspot, setIsEditingHotspot] = useState(false);
  const [hotspotId, setHotspotId] = useState("");
  const [hotspotTitleEn, setHotspotTitleEn] = useState("");
  const [hotspotTitleAr, setHotspotTitleAr] = useState("");
  const [hotspotDescEn, setHotspotDescEn] = useState("");
  const [hotspotDescAr, setHotspotDescAr] = useState("");
  const [hotspotX, setHotspotX] = useState("");
  const [hotspotY, setHotspotY] = useState("");

  const [savingHero, setSavingHero] = useState(false);
  const [savingShowroom, setSavingShowroom] = useState(false);
  const [savingHotspots, setSavingHotspots] = useState(false);

  const heroInputRef = useRef<HTMLInputElement>(null);
  const showroomInputRef = useRef<HTMLInputElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (showHotspotForm && formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [showHotspotForm, hotspotId]);

  const defaultHero = "https://lh3.googleusercontent.com/aida-public/AB6AXuAYvxtb32pCwxlMIIspwaFEBnKjPYuRsJ8Ai_3RxYxqy-t6D0x87Hp7PwPPloyLJbcgzLp_ko-fRYVq4TNoFSgaW6RYHKwQ5BSwP13-jPq9SyJ9aCFjzmfJRx3-VaAp0hSCX2FGHE6RNk3UZ3B4_xjmJz3V-RVL35CRS6weXZedMkqCElCSydmajWPfiIZwmbvmUHjsu9WZpDXQwY7GhcyVMVqK45dCiAiZA7UOmu1fEyFAZCEd_Xn-CFZBvlb4F9oRjIvdkhn_sfY";
  const defaultShowroom = "/facility-map.png";
  const defaultHotspotsList: Hotspot[] = [
    {
      id: "access-control",
      title: "Biometric Access Control",
      titleAr: "جهاز التحكم بالدخول بالبصمة",
      desc: "BP-500 professional access control terminal with fingerprint, card recognition, and cyan indicator.",
      descAr: "جهاز تحكم احترافي بالبصمة والبطاقات الذكية مع مؤشر حالة LED أزرق سرعة استجابة فائقة.",
      x: "42%",
      y: "55%"
    },
    {
      id: "gates",
      title: "Smart Security Gate",
      titleAr: "بوابة أمنية ذكية",
      desc: "SG-1000 stainless steel turnstile gate for modern office security and high throughput access control.",
      descAr: "بوابات دوارة ذكية مصنوعة من الفولاذ المقاوم للصدأ ومصممة لمعدلات التدفق والربط مع الأجهزة الأمنية.",
      x: "25%",
      y: "65%"
    },
    {
      id: "cctv",
      title: "4K Outdoor Surveillance Dome",
      titleAr: "أنظمة كاميرات المراقبة",
      desc: "CCTV-4K weatherproof surveillance camera with advanced night vision and high-definition smart streaming.",
      descAr: "كاميرات مراقبة خارجية فائقة الوضوح 8 ميجابكسل مقاومة للماء مع رؤية ليلية متطورة.",
      x: "78%",
      y: "25%"
    }
  ];

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/settings");
      if (res.ok) {
        const body = await res.json();
        const list = body.data ?? body ?? [];
        
        const heroSetting = list.find((s: any) => s.key === "hero_image");
        const showroomSetting = list.find((s: any) => s.key === "showroom_image");
        const hotspotsSetting = list.find((s: any) => s.key === "showroom_hotspots");

        setHeroImage(heroSetting?.value || defaultHero);
        setShowroomImage(showroomSetting?.value || defaultShowroom);

        if (hotspotsSetting?.value) {
          try {
            setHotspots(JSON.parse(hotspotsSetting.value));
          } catch (e) {
            setHotspots(defaultHotspotsList);
          }
        } else {
          setHotspots(defaultHotspotsList);
        }
      } else {
        setError(locale === "ar" ? "فشل تحميل الإعدادات من الخادم." : "Failed to load settings.");
      }
    } catch (err) {
      setError(locale === "ar" ? "تعذر الاتصال بالخادم." : "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleUpload = async (file: File, type: "hero" | "showroom") => {
    const setter = type === "hero" ? setUploadingHero : setUploadingShowroom;
    setter(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const body = await res.json();
        const data = body.data ?? body;
        const relativeUrl = data.publicUrl || data.url || "";
        if (type === "hero") {
          setHeroImage(relativeUrl);
        } else {
          setShowroomImage(relativeUrl);
        }
      } else {
        alert(locale === "ar" ? "فشل رفع الصورة." : "Upload failed.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error uploading file.");
    } finally {
      setter(false);
    }
  };

  const handleSaveSetting = async (key: string, value: string, setSaving: (v: boolean) => void) => {
    setSaving(true);
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/settings/${key}`, {
        method: "PUT",
        body: JSON.stringify({
          value,
          isPublic: true,
          namespace: "general",
        }),
      });

      if (res.ok) {
        alert(locale === "ar" ? "تم الحفظ بنجاح." : "Saved successfully.");
      } else {
        alert(locale === "ar" ? "فشل الحفظ." : "Failed to save settings.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setHotspotX(`${x.toFixed(1)}%`);
    setHotspotY(`${y.toFixed(1)}%`);
    setIsEditingHotspot(false);
    setHotspotId(`spot-${Date.now().toString().slice(-4)}`);
    setHotspotTitleEn("");
    setHotspotTitleAr("");
    setHotspotDescEn("");
    setHotspotDescAr("");
    setShowHotspotForm(true);
  };

  const handleSelectHotspot = (h: Hotspot) => {
    setHotspotId(h.id);
    setHotspotTitleEn(h.title);
    setHotspotTitleAr(h.titleAr);
    setHotspotDescEn(h.desc);
    setHotspotDescAr(h.descAr);
    setHotspotX(h.x);
    setHotspotY(h.y);
    setIsEditingHotspot(true);
    setShowHotspotForm(true);
  };

  const handleSaveHotspot = async (e: React.FormEvent) => {
    e.preventDefault();
    const newHotspot: Hotspot = {
      id: hotspotId.toLowerCase().replace(/[^a-z0-9-_]/g, ""),
      title: hotspotTitleEn,
      titleAr: hotspotTitleAr,
      desc: hotspotDescEn,
      descAr: hotspotDescAr,
      x: hotspotX,
      y: hotspotY,
    };

    let updatedHotspots = [];
    if (isEditingHotspot) {
      updatedHotspots = hotspots.map((h) => (h.id === hotspotId ? newHotspot : h));
    } else {
      if (hotspots.some((h) => h.id === newHotspot.id)) {
        alert(locale === "ar" ? "الرمز التعريفي للموقع مكرر!" : "Hotspot ID already exists!");
        return;
      }
      updatedHotspots = [...hotspots, newHotspot];
    }

    setHotspots(updatedHotspots);
    setShowHotspotForm(false);

    try {
      await adminFetch("http://localhost:5000/v1/admin/settings/showroom_hotspots", {
        method: "PUT",
        body: JSON.stringify({
          value: JSON.stringify(updatedHotspots),
          isPublic: true,
          namespace: "general",
        }),
      });
    } catch (err) {
      console.error("Auto-saving hotspots failed:", err);
    }
  };

  const handleDeleteHotspot = async (id: string) => {
    if (window.confirm(locale === "ar" ? "هل أنت متأكد من حذف هذه النقطة التفاعلية؟" : "Are you sure you want to delete this hotspot?")) {
      const updated = hotspots.filter((h) => h.id !== id);
      setHotspots(updated);
      if (hotspotId === id) {
        setShowHotspotForm(false);
      }

      try {
        await adminFetch("http://localhost:5000/v1/admin/settings/showroom_hotspots", {
          method: "PUT",
          body: JSON.stringify({
            value: JSON.stringify(updated),
            isPublic: true,
            namespace: "general",
          }),
        });
      } catch (err) {
        console.error("Auto-saving hotspots failed:", err);
      }
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center border-b border-outline-variant pb-5">
        <div>
          <h2 className="text-xl font-headline font-bold text-on-surface">
            {locale === "ar" ? "تعديل واجهة المتجر والمعرض" : "Homepage & Showroom Editor"}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1 font-light">
            {locale === "ar"
              ? "إدارة صورة الواجهة الرئيسية، خريطة المعرض الرقمي، والنقاط الأمنية التفاعلية ومواقعها."
              : "Manage main landing hero assets, virtual showroom map, and interactive hotspot coordinates."}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs text-on-surface-variant font-light animate-pulse">
          {locale === "ar" ? "جاري تحميل الإعدادات..." : "Loading page configuration..."}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Hero & Map Settings Inputs */}
          <div className="xl:col-span-4 space-y-6">
            {/* Hero Image Block */}
            <div className="border border-outline-variant rounded-2xl bg-surface-container-low p-6 space-y-4">
              <div>
                <h3 className="font-headline font-bold text-sm text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">photo_camera</span>
                  {locale === "ar" ? "صورة الواجهة (Hero Image)" : "Landing Hero Image"}
                </h3>
                <p className="text-[10px] text-primary/80 mt-1">
                  {locale === "ar"
                    ? "* المقاس الموصى به: 1920x1080 بكسل (نسبة عرض إلى ارتفاع 16:9) للحصول على أفضل دقة."
                    : "* Recommended size: 1920x1080px (16:9 aspect ratio) for full-screen hero displays."}
                </p>
              </div>
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={heroImage}
                  onChange={(e) => setHeroImage(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  placeholder="Hero image URL"
                />

                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={heroInputRef}
                    onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "hero")}
                    className="hidden"
                    accept="image/*"
                  />
                  <button
                    type="button"
                    onClick={() => heroInputRef.current?.click()}
                    disabled={uploadingHero}
                    className="flex-1 bg-secondary hover:bg-secondary/80 border border-outline-variant font-bold py-2 rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[16px]">upload</span>
                    {uploadingHero ? (locale === "ar" ? "جاري الرفع..." : "Uploading...") : (locale === "ar" ? "رفع صورة" : "Upload File")}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleSaveSetting("hero_image", heroImage, setSavingHero)}
                    disabled={savingHero}
                    className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-6 rounded-xl text-xs cursor-pointer transition-all shadow-sm"
                  >
                    {savingHero ? t.saving : (locale === "ar" ? "حفظ" : "Save")}
                  </button>
                </div>
              </div>

              {heroImage && (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-outline-variant mt-2 bg-secondary">
                  <img
                    src={getHeroImageSrc(heroImage)}
                    alt="Hero preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Showroom Map Image Block */}
            <div className="border border-outline-variant rounded-2xl bg-surface-container-low p-6 space-y-4">
              <div>
                <h3 className="font-headline font-bold text-sm text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">map</span>
                  {locale === "ar" ? "خريطة المعرض (Showroom Map)" : "Showroom Facility Map"}
                </h3>
                <p className="text-[10px] text-primary/80 mt-1">
                  {locale === "ar"
                    ? "* المقاس الموصى به: 1200x675 بكسل (نسبة عرض إلى ارتفاع 16:9) للحصول على أفضل دقة."
                    : "* Recommended size: 1200x675px (16:9 aspect ratio) with high contrast."}
                </p>
              </div>
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={showroomImage}
                  onChange={(e) => setShowroomImage(e.target.value)}
                  className="w-full bg-secondary border border-outline-variant rounded-xl px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  placeholder="Showroom map image URL"
                />

                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={showroomInputRef}
                    onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "showroom")}
                    className="hidden"
                    accept="image/*"
                  />
                  <button
                    type="button"
                    onClick={() => showroomInputRef.current?.click()}
                    disabled={uploadingShowroom}
                    className="flex-1 bg-secondary hover:bg-secondary/80 border border-outline-variant font-bold py-2 rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[16px]">upload</span>
                    {uploadingShowroom ? (locale === "ar" ? "جاري الرفع..." : "Uploading...") : (locale === "ar" ? "رفع صورة" : "Upload File")}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleSaveSetting("showroom_image", showroomImage, setSavingShowroom)}
                    disabled={savingShowroom}
                    className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-6 rounded-xl text-xs cursor-pointer transition-all shadow-sm"
                  >
                    {savingShowroom ? t.saving : (locale === "ar" ? "حفظ" : "Save")}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Map Hotspot Canvas */}
          <div className="xl:col-span-8 space-y-6">
            <div className="border border-outline-variant rounded-2xl bg-surface-container-low p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-outline-variant pb-4">
                <div>
                  <h3 className="font-headline font-bold text-sm text-on-surface">
                    {locale === "ar" ? "لوحة النقاط التفاعلية الخريطة" : "Interactive Hotspots Canvas"}
                  </h3>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">
                    {locale === "ar" ? "انقر على الخريطة في الأسفل لتعيين نقطة أمنية تفاعلية جديدة بموقع نقرك." : "Click anywhere on the map image below to place a new security hotspot at that exact location."}
                  </p>
                </div>
                <button
                  onClick={() => handleSaveSetting("showroom_hotspots", JSON.stringify(hotspots), setSavingHotspots)}
                  disabled={savingHotspots}
                  className="bg-primary text-white hover:bg-primary-hover font-bold py-2 px-6 rounded-xl text-xs cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  {savingHotspots ? t.saving : (locale === "ar" ? "حفظ كافة النقاط" : "Save Hotspots JSON")}
                </button>
              </div>

              {/* Map Canvas */}
              <div className="relative glassmorphic rounded-2xl p-2 border border-outline-variant overflow-hidden">
                <div
                  ref={mapContainerRef}
                  onClick={handleMapClick}
                  className="relative w-full aspect-video rounded-xl overflow-hidden bg-secondary border border-outline-variant/60 cursor-crosshair group shadow-inner"
                >
                  <img
                    src={getShowroomImageSrc(showroomImage)}
                    alt="Facility Map Editor"
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />

                  {/* Hotspots Render */}
                  {hotspots.map((h) => (
                    <div
                      key={h.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectHotspot(h);
                      }}
                      className="absolute w-5 h-5 bg-primary rounded-full relative flex items-center justify-center cursor-pointer hover:scale-125 transition-transform z-20 shadow-md"
                      style={{
                        top: h.y,
                        left: h.x,
                        transform: "translate(-50%, -50%)",
                      }}
                      title={locale === "ar" ? h.titleAr : h.title}
                    >
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hotspot Creation/Edit Overlay Form */}
              {showHotspotForm && (
                <form
                  ref={formRef}
                  onSubmit={handleSaveHotspot}
                  className="border border-outline-variant rounded-xl bg-secondary/30 p-5 space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-outline-variant/60 pb-3">
                    <h4 className="font-headline font-bold text-xs text-on-surface">
                      {isEditingHotspot
                        ? (locale === "ar" ? "تعديل النقطة التفاعلية" : `Edit Hotspot: ${hotspotId}`)
                        : (locale === "ar" ? `إضافة نقطة جديدة بموقع: X: ${hotspotX}, Y: ${hotspotY}` : `Add New Hotspot at X: ${hotspotX}, Y: ${hotspotY}`)}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowHotspotForm(false)}
                      className="text-[10px] text-red-400 hover:underline cursor-pointer"
                    >
                      {locale === "ar" ? "إغلاق" : "Close"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      {/* ID */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                          Hotspot ID (Unique Slug) *
                        </label>
                        <input
                          type="text"
                          required
                          disabled={isEditingHotspot}
                          value={hotspotId}
                          onChange={(e) => setHotspotId(e.target.value)}
                          placeholder="e.g. cctv-camera"
                          className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                        />
                      </div>
                      {/* X / Y */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                            Coordinate X
                          </label>
                          <input
                            type="text"
                            required
                            value={hotspotX}
                            onChange={(e) => setHotspotX(e.target.value)}
                            className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-mono"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                            Coordinate Y
                          </label>
                          <input
                            type="text"
                            required
                            value={hotspotY}
                            onChange={(e) => setHotspotY(e.target.value)}
                            className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* English Fields */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                          Title (EN) *
                        </label>
                        <input
                          type="text"
                          required
                          value={hotspotTitleEn}
                          onChange={(e) => setHotspotTitleEn(e.target.value)}
                          placeholder="Hotspot Title"
                          className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                          Description (EN) *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={hotspotDescEn}
                          onChange={(e) => setHotspotDescEn(e.target.value)}
                          placeholder="Hotspot Description..."
                          className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Arabic Fields */}
                    <div className="space-y-4 md:col-span-2 border-t border-outline-variant/40 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                          اسم النقطة (العربية) *
                        </label>
                        <input
                          type="text"
                          required
                          value={hotspotTitleAr}
                          onChange={(e) => setHotspotTitleAr(e.target.value)}
                          placeholder="مثال: نظام كاميرات المراقبة"
                          className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none text-right"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider block">
                          وصف النقطة (العربية) *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={hotspotDescAr}
                          onChange={(e) => setHotspotDescAr(e.target.value)}
                          placeholder="وصف مختصر للأجهزة..."
                          className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none text-right"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    {isEditingHotspot && (
                      <button
                        type="button"
                        onClick={() => handleDeleteHotspot(hotspotId)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold py-2 px-5 rounded-lg text-xs cursor-pointer transition-colors"
                      >
                        {locale === "ar" ? "حذف النقطة" : "Delete Hotspot"}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="bg-primary text-white font-bold py-2 px-6 rounded-lg text-xs cursor-pointer hover:bg-primary-hover transition-colors"
                    >
                      {locale === "ar" ? "حفظ النقطة" : "Save Hotspot"}
                    </button>
                  </div>
                </form>
              )}

              {/* Hotspots List Table */}
              <div className="border border-outline-variant rounded-xl bg-secondary/10 overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <thead>
                    <tr className="bg-secondary/40 border-b border-outline-variant text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Name (EN)</th>
                      <th className="px-4 py-3">اسم النقطة (AR)</th>
                      <th className="px-4 py-3">Coordinates (X, Y)</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60">
                    {hotspots.map((h) => (
                      <tr key={h.id} className="hover:bg-secondary/20 transition-colors">
                        <td className="px-4 py-3 font-mono text-[10px]">{h.id}</td>
                        <td className="px-4 py-3 font-bold">{h.title}</td>
                        <td className="px-4 py-3">{h.titleAr}</td>
                        <td className="px-4 py-3 font-mono text-[10px]">X: {h.x}, Y: {h.y}</td>
                        <td className="px-4 py-3 flex gap-2 justify-center items-center">
                          <button
                            type="button"
                            onClick={() => handleSelectHotspot(h)}
                            className="p-1 border border-outline-variant rounded hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer text-on-surface-variant"
                          >
                            <span className="material-symbols-outlined text-[15px] pointer-events-none">edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHotspot(h.id)}
                            className="p-1 border border-outline-variant rounded hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer text-on-surface-variant"
                          >
                            <span className="material-symbols-outlined text-[15px] pointer-events-none">delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
