"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getTranslation } from "@/lib/translations";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

const DEFAULT_ABOUT_CONFIG = {
  heroTitleEn: "Securing What Matters Most.",
  heroTitleAr: "نؤمّن ما يهمك أولاً.",
  heroSubtitleEn:
    "Black Point Security is a specialized security technology and engineering provider delivering enterprise access control systems, automatic barriers, pedestrian turnstiles, and intelligent surveillance solutions across Egypt.",
  heroSubtitleAr:
    "بلاك بوينت للأنظمة الأمنية هي شركة متخصصة في تكنولوجيا وحلول الأنظمة الأمنية المتكاملة، نقدم أنظمة التحكم في الدخول، البوابات الإلكترونية ومصدات السيارات، بوابات الأفراد، وأنظمة المراقبة الذكية في مصر.",
  whoWeAreTitleEn: "Who We Are",
  whoWeAreTitleAr: "من نحن",
  whoWeAreBodyEn:
    "Black Point Security provides integrated electronic security systems and physical access infrastructure for residential communities, commercial buildings, corporate offices, and industrial facilities.\n\nOur portfolio spans biometric and RFID access control, high-duty automatic parking barriers, stainless-steel pedestrian turnstiles, 4K IP CCTV surveillance, and specialized security accessories. Every solution is backed by technical consultation, professional installation support, and dedicated customer service.",
  whoWeAreBodyAr:
    "تقدم شركة بلاك بوينت للأنظمة الأمنية حلولاً متكاملة لأنظمة التيار الخفيف والتحكم في الدخول للمجتمعات السكنية، المباني التجارية، المقرات الإدارية، والمنشآت الصناعية.\n\nتشمل محفظة حلولنا أنظمة البصمة والكروت الذكية، بوابات الجراجات الأوتوماتيكية ومصدات السيارات، بوابات عبور الأفراد، كاميرات المراقبة الشبكية فائقة الدقة، وملحقات الأنظمة الأمنية، مع التزامنا الكامل بالاستشارات الفنية الدقيقة وخدمات التركيب والدعم الفني.",
  phones: ["01036450491", "01202799880", "01036451684"],
  email: "info@blackpointsec.com",
  whatsapp: "201202799880",
  addressEn: "Fifth Settlement, New Cairo, Cairo, Egypt",
  addressAr: "التجمع الخامس، القاهرة الجديدة، القاهرة، مصر",
  workingHoursEn: "Sunday – Thursday: 9:00 AM – 6:00 PM",
  workingHoursAr: "الأحد – الخميس: 9:00 صباحاً – 6:00 مساءً",
  mapUrl: "https://maps.google.com/?q=Fifth+Settlement,+New+Cairo,+Egypt",
};

export default function AboutUsPage({ scrollToContact = false }: { scrollToContact?: boolean }) {
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  const t = getTranslation(locale);
  const isAr = locale === "ar";

  const [config, setConfig] = useState(DEFAULT_ABOUT_CONFIG);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  // Contact form state
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch settings, categories, brands, projects
    fetch(`${API_BASE_URL}/v1/settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const data = body?.data ?? body;
        if (data?.about_us_config) {
          const parsed =
            typeof data.about_us_config === "string"
              ? JSON.parse(data.about_us_config)
              : data.about_us_config;
          setConfig((prev) => ({ ...prev, ...parsed }));
        }
      })
      .catch(() => {});

    fetch(`${API_BASE_URL}/v1/categories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const list = body?.data ?? body;
        if (Array.isArray(list)) setCategories(list);
      })
      .catch(() => {});

    fetch(`${API_BASE_URL}/v1/brands`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const list = body?.data ?? body;
        if (Array.isArray(list)) setBrands(list);
      })
      .catch(() => {});

    fetch(`${API_BASE_URL}/v1/projects`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const list = body?.data ?? body;
        if (Array.isArray(list)) setProjects(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (scrollToContact) {
      const timer = setTimeout(() => {
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [scrollToContact]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      type: "contact",
      name: formData.get("name"),
      companyName: formData.get("companyName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      category: formData.get("category"),
      message: formData.get("message"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Something went wrong. Please try again.");
      }
    } catch {
      alert("Failed to send message. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const whyChooseItems = [
    {
      icon: "verified",
      titleEn: "Quality Security Products",
      titleAr: "منتجات أمنية معتمدة وعالية الجودة",
      descEn:
        "Carefully selected hardware engineered for continuous operation in demanding residential, commercial, and industrial environments.",
      descAr:
        "أجهزة ومعدات مختارة بعناية للعمل بكفاءة عالية واستمرارية في البيئات السكنية والتجارية والصناعية.",
    },
    {
      icon: "engineering",
      titleEn: "Professional Engineering Solutions",
      titleAr: "حلول هندسية متكاملة",
      descEn:
        "Complete system architecture combining access control, gate automation, and surveillance into a cohesive security ecosystem.",
      descAr:
        "تصميم متكامل يربط بين أنظمة التحكم بالدخول والبوابات الإلكترونية وكاميرات المراقبة في منظومة واحدة.",
    },
    {
      icon: "memory",
      titleEn: "Technical Expertise",
      titleAr: "خبرة فنية متخصصة",
      descEn:
        "Specialized guidance to help you select the right barrier arm length, turnstile throughput, or camera coverage for your site.",
      descAr:
        "استشارات فنية دقيقة لاختيار المواصفات المناسبة لكل موقع من حيث أطوال حواجز الجراجات ومعدلات العبور والتغطية الأمنية.",
    },
    {
      icon: "support_agent",
      titleEn: "Dedicated Customer Support",
      titleAr: "دعم فني وخدمة ما بعد البيع",
      descEn:
        "Responsive technical assistance, installation guidance, and ongoing maintenance support for long-term operational reliability.",
      descAr:
        "متابعة مستمرة ودعم فني سريع لخدمات التركيب والتشغيل والصيانة لضمان استقرار الأنظمة على المدى الطويل.",
    },
    {
      icon: "shield_lock",
      titleEn: "Reliable Technology",
      titleAr: "تقنيات موثوقة ومستقرة",
      descEn:
        "Proven biometric readers, heavy-duty barrier motors, and smart IP cameras built for accuracy and durability.",
      descAr:
        "أجهزة بصمة دقيقة، مواتير بوابات للخدمة الشاقة، وكاميرات ذكية مصممة لتحمل ظروف التشغيل المختلفة.",
    },
    {
      icon: "tune",
      titleEn: "Tailored Facility Solutions",
      titleAr: "حلول مخصصة حسب احتياج المنشأة",
      descEn:
        "Scalable security configurations adapted to single entrances, multi-gate compounds, or enterprise headquarters.",
      descAr:
        "أنظمة مرنة قابلة للتوسع تناسب المداخل الفردية أو الكمبوندات السكنية متعددة البوابات أو المقرات الإدارية الكبرى.",
    },
  ];

  const industries = [
    {
      icon: "holiday_village",
      nameEn: "Residential Communities & Compounds",
      nameAr: "المجتمعات السكنية والكمبوندات",
      descEn: "Gate barriers, resident RFID access, and perimeter CCTV surveillance.",
      descAr: "بوابات الجراجات، كروت دخول السكان، وتأمين الأسوار والمداخل بكاميرات المراقبة.",
    },
    {
      icon: "domain",
      nameEn: "Commercial Buildings",
      nameAr: "المباني والمراكز التجارية",
      descEn: "Visitor management, lobby turnstiles, and parking control systems.",
      descAr: "بوابات دخول الأفراد في المداخل الرئيسية، تنظيم الجراجات، ومراقبة الممرات.",
    },
    {
      icon: "apartment",
      nameEn: "Corporate Offices",
      nameAr: "المقرات الإدارية والشركات",
      descEn: "Biometric time attendance, smart door locks, and restricted zone access.",
      descAr: "أجهزة الحضور والانصراف بالبصمة والوجه، والتحكم في الأبواب والمناطق الحساسة.",
    },
    {
      icon: "hotel",
      nameEn: "Hotels & Hospitality",
      nameAr: "الفنادق والمنشآت السياحية",
      descEn: "Discreet high-definition surveillance and smooth vehicle & guest access.",
      descAr: "أنظمة مراقبة عالية الدقة وتنظيم سلس لدخول السيارات والنزلاء.",
    },
    {
      icon: "factory",
      nameEn: "Industrial Facilities & Warehouses",
      nameAr: "المصانع والمنشآت الصناعية والمخازن",
      descEn: "Heavy-duty gate automation, full-height turnstiles, and rugged outdoor cameras.",
      descAr: "بوابات الخدمة الشاقة، بوابات الأفراد، وكاميرات خارجية مقاومة للعوامل الجوية.",
    },
    {
      icon: "storefront",
      nameEn: "Retail & Shopping Centers",
      nameAr: "المولات والمحال التجارية",
      descEn: "High-traffic parking barriers, store surveillance, and loss prevention systems.",
      descAr: "أنظمة إدارة ساحات الانتظار عالية الكثافة وأنظمة المراقبة والحماية.",
    },
  ];

  const displayCategories =
    categories.length > 0
      ? categories
      : [
          {
            slug: "access-control",
            translations: [
              { locale: "en", name: "Access Control Systems", description: "Biometric terminals, RFID controllers, and smart locks." },
              { locale: "ar", name: "أنظمة التحكم بالدخول", description: "أجهزة البصمة والوجه ولوحات التحكم والأقفال الذكية." },
            ],
          },
          {
            slug: "gates",
            translations: [
              { locale: "en", name: "Automatic Barriers & Security Gates", description: "Parking barriers, pedestrian turnstiles, and gate motors." },
              { locale: "ar", name: "البوابات الأمنية وحواجز الجراجات", description: "حواجز مواقف السيارات وبوابات الأفراد ومواتير البوابات." },
            ],
          },
          {
            slug: "cctv",
            translations: [
              { locale: "en", name: "CCTV & Surveillance Systems", description: "High-definition IP cameras, NVRs, and smart video monitoring." },
              { locale: "ar", name: "أنظمة كاميرات المراقبة", description: "كاميرات مراقبة شبكية فائقة الوضوح وأجهزة تسجيل ذكية." },
            ],
          },
        ];

  return (
    <div className="bg-surface min-h-screen font-body text-on-surface" dir={isAr ? "rtl" : "ltr"}>
      {/* SECTION A — HERO */}
      <section className="relative pt-32 pb-20 px-6 bg-secondary border-b border-outline-variant overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              {isAr ? "بلاك بوينت للأنظمة الأمنية" : "Black Point Security Technology"}
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-on-surface font-headline leading-tight">
              {isAr ? config.heroTitleAr : config.heroTitleEn}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed max-w-2xl">
              {isAr ? config.heroSubtitleAr : config.heroSubtitleEn}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href={`/${locale}/products`}
                className="px-6 py-3.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold hover:bg-primary-hover transition-all shadow-sm flex items-center gap-2"
              >
                <span>{isAr ? "استكشف حلولنا ومنتجاتنا" : "Explore Our Solutions"}</span>
                <span className="material-symbols-outlined text-base">
                  {isAr ? "arrow_back" : "arrow_forward"}
                </span>
              </Link>
              <a
                href="#contact"
                className="px-6 py-3.5 rounded-xl bg-white border border-outline-variant text-on-surface text-xs sm:text-sm font-bold hover:border-primary hover:text-primary transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">support_agent</span>
                <span>{isAr ? "تواصل مع فريقنا" : "Contact Our Team"}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-outline-variant p-6 shadow-md space-y-5">
              <div className="aspect-video rounded-2xl bg-secondary border border-outline-variant overflow-hidden flex items-center justify-center p-6">
                <img
                  src="/facility-map.png"
                  alt="Black Point Security Infrastructure"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-secondary border border-outline-variant">
                  <span className="material-symbols-outlined text-primary text-2xl mb-1">
                    sensor_door
                  </span>
                  <h3 className="text-xs font-bold text-on-surface">
                    {isAr ? "أنظمة التحكم والبوابات" : "Access & Gate Automation"}
                  </h3>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    {isAr ? "حلول متكاملة للمداخل والجراجات" : "Turnstiles, barriers & biometrics"}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-secondary border border-outline-variant">
                  <span className="material-symbols-outlined text-primary text-2xl mb-1">
                    videocam
                  </span>
                  <h3 className="text-xs font-bold text-on-surface">
                    {isAr ? "المراقبة والحماية الذكية" : "Smart Surveillance"}
                  </h3>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    {isAr ? "كاميرات مراقبة شبكية عالية الدقة" : "Enterprise IP CCTV & NVR systems"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B — WHO WE ARE */}
      <section className="py-16 px-6 bg-white border-b border-outline-variant">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isAr ? "نبذة عن الشركة" : "About Black Point Security"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface">
              {isAr ? config.whoWeAreTitleAr : config.whoWeAreTitleEn}
            </h2>
            <div className="p-5 rounded-2xl bg-secondary border border-outline-variant space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">workspace_premium</span>
                </span>
                <div>
                  <h3 className="text-xs font-bold text-on-surface">
                    {isAr ? "نهج يركز على الحلول المتكاملة" : "Solutions-Oriented Approach"}
                  </h3>
                  <p className="text-[11px] text-on-surface-variant">
                    {isAr
                      ? "ندرس متطلبات موقعك لنوصي بالمعدات الأنسب فنياً وعملياً."
                      : "We evaluate your site requirements to recommend the right security hardware."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
            {isAr ? config.whoWeAreBodyAr : config.whoWeAreBodyEn}
          </div>
        </div>
      </section>

      {/* SECTION C — OUR SOLUTIONS (DATABASE CATEGORIES) */}
      <section className="py-16 px-6 bg-secondary border-b border-outline-variant">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {isAr ? "مجالات التخصص" : "Security Portfolio"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface mt-1">
                {isAr ? "حلولنا وأقسام المنتجات" : "Our Security Solutions"}
              </h2>
            </div>
            <Link
              href={`/${locale}/products`}
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              <span>{isAr ? "تصفح جميع المنتجات" : "View Full Product Catalog"}</span>
              <span className="material-symbols-outlined text-sm">
                {isAr ? "arrow_back" : "arrow_forward"}
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayCategories.map((cat: any) => {
              const tr =
                cat.translations?.find((x: any) => x.locale === locale) ||
                cat.translations?.[0] || { name: cat.slug, description: "" };
              return (
                <Link
                  key={cat.slug}
                  href={`/${locale}/products?category=${cat.slug}`}
                  className="group p-6 rounded-2xl bg-white border border-outline-variant hover:border-primary shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      {cat.slug.includes("gate") ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-6 h-6 text-primary"
                          aria-label="Barrier Gate"
                        >
                          <rect x="2" y="10" width="5" height="10" rx="1" />
                          <circle cx="4.5" cy="13" r="1" fill="currentColor" />
                          <path d="M7 12h15v2.5H7z" />
                          <path d="M10 12l2 2.5" />
                          <path d="M15 12l2 2.5" />
                          <path d="M20 12l1.5 2" />
                          <path d="M1 20h7" />
                        </svg>
                      ) : (
                        <span className="material-symbols-outlined">
                          {cat.slug.includes("cctv") ? "videocam" : "sensor_door"}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold font-headline text-on-surface group-hover:text-primary transition-colors">
                      {tr.name}
                    </h3>
                    {tr.description && (
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {tr.description}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-bold text-primary flex items-center gap-1 pt-2">
                    <span>{isAr ? "استعرض المنتجات" : "Explore Category"}</span>
                    <span className="material-symbols-outlined text-sm">
                      {isAr ? "arrow_back" : "arrow_forward"}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION D — WHY CHOOSE BLACK POINT? */}
      <section className="py-16 px-6 bg-white border-b border-outline-variant">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isAr ? "قيمنا ومميزاتنا" : "Value Proposition"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface">
              {isAr ? "لماذا تختار بلاك بوينت؟" : "Why Choose Black Point?"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyChooseItems.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-secondary border border-outline-variant space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-outline-variant text-primary flex items-center justify-center shadow-2xs">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <h3 className="text-sm font-bold text-on-surface">
                  {isAr ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {isAr ? item.descAr : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION E — INDUSTRIES WE SERVE */}
      <section className="py-16 px-6 bg-secondary border-b border-outline-variant">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isAr ? "القطاعات التي نخدمها" : "Sectors & Applications"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface">
              {isAr ? "قطاعات الأعمال والمنشآت" : "Industries We Serve"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {industries.map((ind, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white border border-outline-variant flex items-start gap-4 shadow-2xs"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined">{ind.icon}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-on-surface">
                    {isAr ? ind.nameAr : ind.nameEn}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {isAr ? ind.descAr : ind.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F — OUR BRANDS */}
      {brands.length > 0 && (
        <section className="py-16 px-6 bg-white border-b border-outline-variant">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {isAr ? "شركاء النجاح والعلامات التجارية" : "Technology Partners"}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface mt-1">
                  {isAr ? "الماركات العالمية المعتمدة" : "Our Brands"}
                </h2>
              </div>
              <Link
                href={`/${locale}/brands`}
                className="text-xs font-bold text-primary hover:underline"
              >
                {isAr ? "عرض جميع الماركات ←" : "View All Brands →"}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {brands.map((brand: any) => {
                const bName =
                  brand.translations?.find((tr: any) => tr.locale === locale)?.name ||
                  brand.translations?.[0]?.name ||
                  brand.slug;
                return (
                  <Link
                    key={brand.id}
                    href={`/${locale}/brands/${brand.slug}`}
                    className="p-5 rounded-2xl bg-secondary border border-outline-variant hover:border-primary hover:bg-white transition-all flex flex-col items-center justify-center gap-3 text-center group"
                  >
                    <div className="h-14 w-full flex items-center justify-center">
                      {brand.logoUrl ? (
                        <img
                          src={resolveStorefrontMediaUrl(brand.logoUrl)}
                          alt={bName}
                          className="max-h-12 max-w-[130px] object-contain"
                        />
                      ) : (
                        <span className="text-sm font-bold font-headline text-on-surface group-hover:text-primary">
                          {bName}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-on-surface-variant group-hover:text-primary">
                      {bName}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION G — OUR PROJECTS */}
      <section className="py-16 px-6 bg-secondary border-b border-outline-variant">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {isAr ? "سابقة الأعمال" : "Project Portfolio"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-headline text-on-surface mt-1">
                {isAr ? "مشاريعنا وحلولنا الميدانية" : "Our Projects"}
              </h2>
            </div>
            <Link
              href={`/${locale}/projects`}
              className="text-xs font-bold text-primary hover:underline"
            >
              {isAr ? "صفحة المشاريع الكاملة ←" : "View Projects Page →"}
            </Link>
          </div>

          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.slice(0, 6).map((proj: any) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-white border border-outline-variant overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {proj.coverImageUrl && (
                      <div className="h-48 bg-secondary border-b border-outline-variant overflow-hidden">
                        <img
                          src={resolveStorefrontMediaUrl(proj.coverImageUrl)}
                          alt={isAr ? proj.titleAr : proj.titleEn}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-bold text-primary">
                        {isAr ? proj.categoryAr || proj.categoryEn : proj.categoryEn}
                      </span>
                      <h3 className="text-base font-bold font-headline text-on-surface">
                        {isAr ? proj.titleAr || proj.titleEn : proj.titleEn}
                      </h3>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {isAr ? proj.summaryAr || proj.summaryEn : proj.summaryEn}
                      </p>
                    </div>
                  </div>
                  {proj.locationEn && (
                    <div className="px-5 py-3 bg-secondary border-t border-outline-variant text-[11px] text-on-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs text-primary">
                        location_on
                      </span>
                      <span>{isAr ? proj.locationAr || proj.locationEn : proj.locationEn}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-outline-variant p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-on-surface">
                  {isAr
                    ? "هل تخطط لتجهيز مشروع أمني جديد؟"
                    : "Planning a New Security Installation or Facility Upgrade?"}
                </h3>
                <p className="text-xs text-on-surface-variant max-w-2xl">
                  {isAr
                    ? "يقدم فريقنا الهندسي معاينات فنية وعروض أسعار مخصصة لمشاريع الكمبوندات والمصانع والمباني الإدارية."
                    : "Our engineering team provides technical consultations, site assessments, and tailored quotations for residential, commercial, and industrial projects."}
                </p>
              </div>
              <Link
                href={`/${locale}/quote`}
                className="px-5 py-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors shrink-0"
              >
                {isAr ? "اطلب مقايسة لمشروعك" : "Request a Project Quote"}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION H — CONTACT US (PRESERVED & ENHANCED AT BOTTOM OF ABOUT US) */}
      <section id="contact" className="py-20 px-6 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isAr ? "تواصل معنا" : "Get in Touch"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-headline text-on-surface">
              {isAr ? "اتصل بفريق بلاك بوينت" : "Contact Us"}
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              {isAr
                ? "نحن هنا لمساعدتك في اختيار الأنظمة الأمنية المناسبة والرد على كافة استفساراتك الفنية والتجارية."
                : "Reach out to our sales and technical support team for product inquiries, installation requests, or custom project quotations."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Verified Contact Details */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-2xl bg-secondary border border-outline-variant flex items-start gap-4">
                <span className="w-11 h-11 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined">call</span>
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-on-surface">
                    {isAr ? "أرقام الهاتف والمبيعات" : "Phone Numbers"}
                  </h3>
                  <div className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant" dir="ltr">
                    {(config.phones || DEFAULT_ABOUT_CONFIG.phones).map((ph) => (
                      <a
                        key={ph}
                        href={`tel:+2${ph.startsWith("0") ? ph : `0${ph}`}`}
                        className="hover:text-primary transition-colors font-semibold"
                      >
                        {ph}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-secondary border border-outline-variant flex items-start gap-4">
                <span className="w-11 h-11 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined">mail</span>
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-on-surface">
                    {isAr ? "البريد الإلكتروني" : "Email Address"}
                  </h3>
                  <a
                    href={`mailto:${config.email || "info@blackpointsec.com"}`}
                    className="text-xs font-mono text-primary hover:underline block"
                  >
                    {config.email || "info@blackpointsec.com"}
                  </a>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-secondary border border-outline-variant flex items-start gap-4">
                <span className="w-11 h-11 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined">location_on</span>
                </span>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-on-surface">
                    {isAr ? "المقر الرئيسي" : "Office Location"}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {isAr ? config.addressAr : config.addressEn}
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {isAr ? config.workingHoursAr : config.workingHoursEn}
                  </p>
                  <a
                    href={config.mapUrl || DEFAULT_ABOUT_CONFIG.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline pt-1"
                  >
                    <span>{isAr ? "عرض الموقع على خرائط جوجل" : "Open in Google Maps"}</span>
                    <span className="material-symbols-outlined text-xs">open_in_new</span>
                  </a>
                </div>
              </div>

              <a
                href={`https://wa.me/${config.whatsapp || "201202799880"}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-base">chat</span>
                <span>{isAr ? "تواصل مباشرة عبر واتساب" : "Chat with Us on WhatsApp"}</span>
              </a>
            </div>

            {/* Categorized Contact Form */}
            <div className="lg:col-span-7 bg-secondary border border-outline-variant p-8 rounded-3xl shadow-xs">
              <h3 className="text-lg font-bold text-on-surface mb-6 border-b border-outline-variant pb-3 font-headline">
                {isAr ? "أرسل استفسارك أو طلبك" : "Send Us a Message"}
              </h3>

              {submitted ? (
                <div className="p-8 text-center space-y-4 bg-white rounded-2xl border border-outline-variant">
                  <span className="material-symbols-outlined text-4xl text-emerald-600">
                    check_circle
                  </span>
                  <h4 className="text-base font-bold text-on-surface">
                    {isAr ? "تم استلام رسالتك بنجاح!" : "Message Received!"}
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    {isAr
                      ? "شكراً لتواصلك مع بلاك بوينت للأنظمة الأمنية. سيقوم فريقنا بالتواصل معك في أقرب وقت."
                      : "Thank you for contacting Black Point Security. Our team will review your inquiry and respond shortly."}
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-5 py-2 border border-outline-variant rounded-xl text-xs font-semibold text-on-surface hover:border-primary cursor-pointer"
                  >
                    {isAr ? "إرسال رسالة أخرى" : "Send another message"}
                  </button>
                </div>
              ) : (
                <form className="space-y-4 text-xs" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                        {t.fullName} *
                      </label>
                      <input
                        name="name"
                        required
                        className="w-full bg-white border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                        {isAr ? "اسم الشركة / المؤسسة (اختياري)" : "Company Name (Optional)"}
                      </label>
                      <input
                        name="companyName"
                        className="w-full bg-white border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                        {t.phone} *
                      </label>
                      <input
                        name="phone"
                        required
                        dir="ltr"
                        className="w-full bg-white border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                        {isAr ? "البريد الإلكتروني (اختياري)" : "Email Address (Optional)"}
                      </label>
                      <input
                        name="email"
                        type="email"
                        dir="ltr"
                        className="w-full bg-white border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                      {isAr ? "نوع الاستفسار" : "Inquiry Category"}
                    </label>
                    <select
                      name="category"
                      defaultValue="Product Inquiry"
                      className="w-full bg-white border border-outline-variant rounded-xl px-4 py-3 text-on-surface focus:border-primary focus:outline-none font-semibold"
                    >
                      <option value="Product Inquiry">
                        {isAr ? "استفسار عن منتج (Product Inquiry)" : "Product Inquiry"}
                      </option>
                      <option value="Installation Request">
                        {isAr ? "طلب تركيب وتوريد (Installation Request)" : "Installation Request"}
                      </option>
                      <option value="Maintenance Request">
                        {isAr ? "طلب صيانة (Maintenance Request)" : "Maintenance Request"}
                      </option>
                      <option value="Technical Support">
                        {isAr ? "دعم فني (Technical Support)" : "Technical Support"}
                      </option>
                      <option value="General Inquiry">
                        {isAr ? "استفسار عام (General Inquiry)" : "General Inquiry"}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1.5">
                      {isAr ? "تفاصيل الرسالة *" : "Message *"}
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={4}
                      placeholder={
                        isAr
                          ? "اكتب تفاصيل استفسارك أو متطلبات موقعك هنا..."
                          : "Describe your security requirements or inquiry here..."
                      }
                      className="w-full bg-white border border-outline-variant rounded-xl p-4 text-on-surface focus:border-primary focus:outline-none resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl shadow-sm transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {loading
                        ? isAr
                          ? "جاري الإرسال..."
                          : "Sending..."
                        : isAr
                        ? "إرسال الرسالة"
                        : "Submit Inquiry"}
                    </span>
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

