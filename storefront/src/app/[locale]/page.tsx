import React from "react";
import { getTranslation } from "@/lib/translations";
import Link from "next/link";
import { Product, Brand } from "@/lib/types";
import ProductCarousel from "@/components/ProductCarousel";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";
import Showroom from "@/components/Showroom";
import QuickQuoteForm from "@/components/QuickQuoteForm";

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const t = getTranslation(locale);
  const isRtl = locale === "ar";

  let products: Product[] = [];
  let bestSellerProducts: Product[] = [];
  let brands: Brand[] = [];
  let blogPosts: any[] = [];
  let projects: any[] = [];
  let settings: Record<string, any> = {};

  try {
    const [prodRes, bestRes, brandsRes, blogRes, projRes, settingsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/v1/products`, { next: { revalidate: 60 } }).catch(() => null),
      fetch(`${API_BASE_URL}/v1/products/best-sellers?limit=8`, { next: { revalidate: 60 } }).catch(
        () => null
      ),
      fetch(`${API_BASE_URL}/v1/brands`, { next: { revalidate: 60 } }).catch(() => null),
      fetch(`${API_BASE_URL}/v1/blog/posts`, { next: { revalidate: 60 } }).catch(() => null),
      fetch(`${API_BASE_URL}/v1/projects`, { next: { revalidate: 60 } }).catch(() => null),
      fetch(`${API_BASE_URL}/v1/settings`, { next: { revalidate: 60 } }).catch(() => null),
    ]);

    if (prodRes?.ok) {
      const body = await prodRes.json();
      products = body.data ?? body ?? [];
    }
    if (bestRes?.ok) {
      const body = await bestRes.json();
      bestSellerProducts = body.data ?? body ?? [];
    }
    if (brandsRes?.ok) {
      const body = await brandsRes.json();
      brands = body.data ?? body ?? [];
    }
    if (blogRes?.ok) {
      const body = await blogRes.json();
      blogPosts = body.data ?? body ?? [];
    }
    if (projRes?.ok) {
      const body = await projRes.json();
      projects = body.data ?? body ?? [];
    }
    if (settingsRes?.ok) {
      const body = await settingsRes.json();
      settings = body.data ?? body ?? {};
    }
  } catch (err) {
    console.error("Failed to fetch homepage data:", err);
  }

  let heroImage =
    settings.hero_image ||
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAYvxtb32pCwxlMIIspwaFEBnKjPYuRsJ8Ai_3RxYxqy-t6D0x87Hp7PwPPloyLJbcgzLp_ko-fRYVq4TNoFSgaW6RYHKwQ5BSwP13-jPq9SyJ9aCFjzmfJRx3-VaAp0hSCX2FGHE6RNk3UZ3B4_xjmJz3V-RVL35CRS6weXZedMkqCElCSydmajWPfiIZwmbvmUHjsu9WZpDXQwY7GhcyVMVqK45dCiAiZA7UOmu1fEyFAZCEd_Xn-CFZBvlb4F9oRjIvdkhn_sfY";
  heroImage = resolveStorefrontMediaUrl(heroImage);

  let showroomImage = settings.showroom_image || "/facility-map.png";
  showroomImage = resolveStorefrontMediaUrl(showroomImage);

  let showroomHotspots = null;
  if (settings.showroom_hotspots) {
    try {
      showroomHotspots =
        typeof settings.showroom_hotspots === "string"
          ? JSON.parse(settings.showroom_hotspots)
          : settings.showroom_hotspots;
    } catch (e) {
      console.error("Failed to parse showroom hotspots setting:", e);
    }
  }

  // Distinct Product Partitioning across Featured, New Arrivals, Best Sellers, and Special Offers
  const specialOffers = products
    .filter((p) => p.salePrice !== undefined && p.salePrice !== null && p.salePrice < p.price)
    .sort((a, b) => {
      const discountA = (a.price - (a.salePrice ?? 0)) / a.price;
      const discountB = (b.price - (b.salePrice ?? 0)) / b.price;
      return discountB - discountA;
    });

  const usedIds = new Set<string>();

  let featuredProducts = products.filter((p) => p.isFeatured === true);
  if (featuredProducts.length === 0) {
    featuredProducts = products.slice(0, 4);
  }
  featuredProducts.slice(0, 4).forEach((p) => usedIds.add(p.id));

  const sortedByDate = [...products].sort((a, b) => {
    const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return db - da;
  });

  let newArrivals = sortedByDate.filter((p) => p.isNewArrival === true && !usedIds.has(p.id));
  if (newArrivals.length === 0) {
    newArrivals = sortedByDate.filter((p) => !usedIds.has(p.id)).slice(0, 6);
  }
  if (newArrivals.length === 0) {
    newArrivals = sortedByDate.slice(0, 6);
  }
  newArrivals.slice(0, 4).forEach((p) => usedIds.add(p.id));

  let bestSellers =
    bestSellerProducts.length > 0
      ? bestSellerProducts
      : products.filter((p) => p.isBestSeller === true);
  const distinctBestSellers = bestSellers.filter((p) => !usedIds.has(p.id));
  if (distinctBestSellers.length >= 2) {
    bestSellers = distinctBestSellers;
  } else if (bestSellers.length === 0) {
    bestSellers = [...products].reverse().slice(0, 6);
  }

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Black Point Security",
    url: "https://blackpointsec.com",
    logo: "https://blackpointsec.com/logo.png",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+20-1036450491",
      contactType: "sales",
      areaServed: "EG",
      availableLanguage: ["en", "ar"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "New Cairo",
      addressRegion: "Cairo",
      addressCountry: "EG",
    },
  };

  const titlePart1 = isRtl ? "أنظمة أمنية ذكية" : "Intelligent Security";
  const titlePart2 = isRtl ? "للسوق المصري" : "Solutions for Egypt";
  const browseStoreText = isRtl ? "تصفح المتجر" : "Explore Catalog";
  const discoverSolutionsText = isRtl ? "اطلب عرض سعر" : "Request a Quote";

  return (
    <div className="bg-surface text-on-surface selection:bg-primary selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-secondary border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className={`lg:col-span-7 ${isRtl ? "text-right" : "text-left"}`}>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-5">
                <span className="material-symbols-outlined text-[16px]">shield</span>
                {isRtl
                  ? "تكنولوجيا الأنظمة الأمنية المتكاملة"
                  : "Enterprise Security & Access Technology"}
              </span>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6 text-on-surface font-headline">
                {titlePart1} <br />
                <span className="text-primary">{titlePart2}</span>
              </h1>
              <p
                className={`text-sm md:text-base text-on-surface-variant mb-10 max-w-xl leading-relaxed font-body ${
                  isRtl ? "ml-auto" : "mr-auto"
                }`}
              >
                {t.heroSub}
              </p>
              <div
                className={`flex flex-col sm:flex-row items-center gap-4 max-w-2xl font-body ${
                  isRtl ? "justify-start" : "justify-start"
                }`}
              >
                <Link
                  href={`/${locale}/products`}
                  className="w-full sm:w-auto bg-primary text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition-all shadow-sm"
                >
                  <span>{browseStoreText}</span>
                  <span className="material-symbols-outlined text-base">shopping_bag</span>
                </Link>
                <Link
                  href={`/${locale}/quote`}
                  className="w-full sm:w-auto bg-white border border-outline-variant text-on-surface px-8 py-4 rounded-xl font-bold hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">request_quote</span>
                  <span>{discoverSolutionsText}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative bg-white p-4 rounded-3xl border border-outline-variant shadow-lg max-w-md w-full">
                <img
                  alt="Black Point Security Technology"
                  className="w-full rounded-2xl object-cover aspect-[4/3]"
                  src={heroImage}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full font-body">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isRtl ? "تصفح حسب الفئة" : "Browse by Category"}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-on-surface font-headline mt-1">
              {isRtl ? "أقسام الأجهزة والأنظمة الأمنية" : "Security Equipment Categories"}
            </h2>
          </div>
          <Link
            href={`/${locale}/products`}
            className="text-xs font-bold text-primary hover:underline"
          >
            {isRtl ? "عرض جميع الفئات ←" : "View All Products →"}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href={`/${locale}/products?category=cctv`}
            className="flex gap-4 p-6 rounded-2xl border border-outline-variant bg-secondary hover:bg-white hover:border-primary hover:shadow-md transition-all duration-300 group"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-3xl">videocam</span>
            </div>
            <div className="text-left rtl:text-right">
              <h3 className="font-headline text-base font-bold text-on-surface group-hover:text-primary transition-colors">
                {t.cctv}
              </h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">{t.cctvDesc}</p>
            </div>
          </Link>

          <Link
            href={`/${locale}/products?category=gates`}
            className="flex gap-4 p-6 rounded-2xl border border-outline-variant bg-secondary hover:bg-white hover:border-primary hover:shadow-md transition-all duration-300 group"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-7 h-7 text-primary"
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
            </div>
            <div className="text-left rtl:text-right">
              <h3 className="font-headline text-base font-bold text-on-surface group-hover:text-primary transition-colors">
                {t.gates}
              </h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                {t.gatesDesc}
              </p>
            </div>
          </Link>

          <Link
            href={`/${locale}/products?category=access-control`}
            className="flex gap-4 p-6 rounded-2xl border border-outline-variant bg-secondary hover:bg-white hover:border-primary hover:shadow-md transition-all duration-300 group"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-3xl">fingerprint</span>
            </div>
            <div className="text-left rtl:text-right">
              <h3 className="font-headline text-base font-bold text-on-surface group-hover:text-primary transition-colors">
                {t.accessControl}
              </h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                {t.accessDesc}
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 3, 4, 5, 6. FEATURED PRODUCTS, NEW ARRIVALS, BEST SELLERS & SPECIAL OFFERS */}
      <section
        id="catalog"
        className="py-12 px-6 max-w-7xl mx-auto w-full border-t border-outline-variant font-body"
      >
        <div className="space-y-12">
          <ProductCarousel
            products={featuredProducts}
            title={t.featuredProducts}
            locale={locale}
          />
          <ProductCarousel products={newArrivals} title={t.newArrivals} locale={locale} />
          <ProductCarousel products={bestSellers} title={t.bestSellers} locale={locale} />
          {specialOffers.length > 0 && (
            <ProductCarousel products={specialOffers} title={t.specialOffers} locale={locale} />
          )}
        </div>
      </section>

      {/* 7. BRANDS AND PARTNERS */}
      {brands.length > 0 && (
        <section className="py-16 px-6 bg-secondary border-t border-outline-variant font-body">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {isRtl ? "شركاء التكنولوجيا" : "Authorized & Partner Brands"}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-on-surface font-headline mt-1">
                  {isRtl ? "الماركات العالمية المعتمدة" : "Our Brands & Partners"}
                </h2>
              </div>
              <Link
                href={`/${locale}/brands`}
                className="text-xs font-bold text-primary hover:underline"
              >
                {isRtl ? "جميع الماركات ←" : "Explore All Brands →"}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {brands.map((brand) => {
                const bName =
                  brand.translations?.find((tr) => tr.locale === locale)?.name ||
                  brand.translations?.[0]?.name ||
                  brand.slug;
                return (
                  <Link
                    key={brand.id}
                    href={`/${locale}/brands/${brand.slug}`}
                    className="p-5 rounded-2xl bg-white border border-outline-variant hover:border-primary shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center gap-2.5 text-center group"
                  >
                    <div className="h-12 flex items-center justify-center">
                      {brand.logoUrl ? (
                        <img
                          src={resolveStorefrontMediaUrl(brand.logoUrl)}
                          alt={bName}
                          className="max-h-11 max-w-[120px] object-contain"
                        />
                      ) : (
                        <span className="text-sm font-bold font-headline text-on-surface group-hover:text-primary">
                          {bName}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-on-surface-variant group-hover:text-primary">
                      {bName}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. OUR SOLUTIONS & INTERACTIVE SHOWROOM */}
      <Showroom locale={locale} customImage={showroomImage} customHotspots={showroomHotspots} />

      {/* 9. COMPLETED PROJECTS */}
      {projects.length > 0 && (
        <section className="py-16 px-6 bg-white border-b border-outline-variant font-body">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {isRtl ? "سابقة الأعمال" : "Verified Deployments"}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-on-surface font-headline mt-1">
                  {isRtl ? "أحدث المشاريع المنفذة" : "Completed Security Projects"}
                </h2>
              </div>
              <Link
                href={`/${locale}/projects`}
                className="text-xs font-bold text-primary hover:underline"
              >
                {isRtl ? "عرض كافة المشاريع ←" : "View All Projects →"}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.slice(0, 3).map((proj: any) => (
                <div
                  key={proj.id}
                  className="rounded-2xl bg-secondary border border-outline-variant overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {proj.coverImageUrl && (
                      <div className="h-48 bg-white border-b border-outline-variant overflow-hidden">
                        <img
                          src={resolveStorefrontMediaUrl(proj.coverImageUrl)}
                          alt={isRtl ? proj.titleAr : proj.titleEn}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-bold text-primary">
                        {isRtl ? proj.categoryAr || proj.categoryEn : proj.categoryEn}
                      </span>
                      <h3 className="text-base font-bold font-headline text-on-surface">
                        {isRtl ? proj.titleAr || proj.titleEn : proj.titleEn}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-3">
                        {isRtl ? proj.summaryAr || proj.summaryEn : proj.summaryEn}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. WHY CHOOSE BLACK POINT? */}
      <section className="py-20 bg-white border-b border-outline-variant font-body text-center">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {isRtl ? "لماذا بلاك بوينت؟" : "Why Choose Black Point?"}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-on-surface font-headline">
              {isRtl
                ? "شريكك الموثوق للأنظمة الأمنية المتكاملة"
                : "Trusted Security Engineering & Support"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-secondary border border-outline-variant space-y-3">
              <span className="material-symbols-outlined text-4xl text-primary">verified</span>
              <h4 className="text-sm font-bold text-on-surface font-headline">
                {isRtl ? "ضمان معتمد للأجهزة" : "Official Hardware Warranty"}
              </h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isRtl
                  ? "نضمن جميع الأجهزة والحلول ضد عيوب الصناعة مع دعم فني معتمد."
                  : "Reliable warranty coverage and genuine spare parts for all supplied equipment."}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-secondary border border-outline-variant space-y-3">
              <span className="material-symbols-outlined text-4xl text-primary">engineering</span>
              <h4 className="text-sm font-bold text-on-surface font-headline">
                {isRtl ? "تركيب وتدريب هندسي" : "Professional Deployment"}
              </h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isRtl
                  ? "يقوم مهندسونا بالتركيب، البرمجة، وتدريب فريق عملكم على التشغيل."
                  : "Our technical specialists design, install, and train your staff on system operation."}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-secondary border border-outline-variant space-y-3">
              <span className="material-symbols-outlined text-4xl text-primary">support_agent</span>
              <h4 className="text-sm font-bold text-on-surface font-headline">
                {isRtl ? "عقود صيانة ودعم فني" : "Ongoing Maintenance"}
              </h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isRtl
                  ? "صيانة دورية ودعم فني متاح لحل أي مشاكل تشغيلية بسرعة وكفاءة."
                  : "Preventive maintenance and rapid technical support to keep your facility secure."}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-secondary border border-outline-variant space-y-3">
              <span className="material-symbols-outlined text-4xl text-primary">
                local_shipping
              </span>
              <h4 className="text-sm font-bold text-on-surface font-headline">
                {isRtl ? "توريد وتركيب بجميع المحافظات" : "Nationwide Coverage"}
              </h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isRtl
                  ? "نشحن ونركب في جميع محافظات جمهورية مصر العربية."
                  : "Fast equipment delivery and project execution across all governorates in Egypt."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. LATEST BLOG ARTICLES */}
      {blogPosts.length > 0 && (
        <section className="py-16 px-6 bg-white border-b border-outline-variant font-body">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {isRtl ? "المدونة التقنية" : "Knowledge Center"}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-on-surface font-headline mt-1">
                  {isRtl ? "أحدث المقالات والنصائح الأمنية" : "Latest Security Insights & Guides"}
                </h2>
              </div>
              <Link
                href={`/${locale}/blog`}
                className="text-xs font-bold text-primary hover:underline"
              >
                {isRtl ? "جميع المقالات ←" : "Read All Articles →"}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogPosts.slice(0, 3).map((post: any) => {
                const tr =
                  post.translations?.find((x: any) => x.locale === locale) ||
                  post.translations?.[0] ||
                  {};
                const coverUrl = resolveStorefrontMediaUrl(
                  post.featuredImageUrl || post.featuredImage?.url
                );
                return (
                  <Link
                    key={post.id}
                    href={`/${locale}/blog/${post.slug}`}
                    className="group rounded-2xl border border-outline-variant bg-secondary hover:bg-white hover:border-primary transition-all overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md"
                  >
                    <div>
                      <div className="h-44 bg-white border-b border-outline-variant overflow-hidden flex items-center justify-center">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={tr.title || post.slug}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <span className="material-symbols-outlined text-3xl text-primary/40">
                            article
                          </span>
                        )}
                      </div>
                      <div className="p-5 space-y-2">
                        <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                          {tr.title || post.slug}
                        </h3>
                        {tr.excerpt && (
                          <p className="text-xs text-on-surface-variant line-clamp-2">
                            {tr.excerpt}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="px-5 py-3 border-t border-outline-variant text-[11px] font-bold text-primary flex items-center justify-between">
                      <span>{isRtl ? "اقرأ المقال" : "Read Article"}</span>
                      <span>{post.readingTimeMinutes || 2} min</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 12. CONTACT & CONSULTATION CTA */}
      <QuickQuoteForm locale={locale} />
    </div>
  );
}
