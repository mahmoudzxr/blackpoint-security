import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  title: "Our Brands & Technology Partners | Black Point Security",
  description:
    "Explore the security hardware brands, surveillance manufacturers, and access control technology partners available at Black Point Security.",
};

async function fetchBrandsAndProducts() {
  try {
    const [brandsRes, prodRes] = await Promise.all([
      fetch(`${API_BASE_URL}/v1/brands`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE_URL}/v1/products`, { next: { revalidate: 60 } }),
    ]);

    const brands = brandsRes.ok ? (await brandsRes.json()).data ?? [] : [];
    const products = prodRes.ok ? (await prodRes.json()).data ?? [] : [];
    return { brands, products };
  } catch (err) {
    console.error("Failed to fetch brands:", err);
    return { brands: [], products: [] };
  }
}

export default async function BrandsListingPage({ params }: Props) {
  const { locale } = await params;
  const isRtl = locale === "ar";
  const { brands, products } = await fetchBrandsAndProducts();

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-white border-b border-[#E2E8F0] py-14 px-6">
        <div className="max-w-screen-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0284C7]/20 bg-[#F0F9FF] text-[#0284C7] text-xs font-bold uppercase tracking-wider mb-4">
            <span className="material-symbols-outlined text-[15px]">verified</span>
            {isRtl ? "العلامات التجارية المعتمدة" : "Technology Ecosystem"}
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#172033] font-headline">
            {isRtl ? "علاماتنا التجارية وشركاء التكنولوجيا" : "Our Brands & Technology Partners"}
          </h1>
          <p className="text-sm md:text-base text-[#64748B] mt-3 max-w-2xl leading-relaxed">
            {isRtl
              ? "توفر بلاك بوينت سيكيوريتي أنظمة ومعدات أمنية أصلية من نخبة العلامات التجارية المتخصصة في التحكم بالدخول والبوابات وكاميرات المراقبة."
              : "Black Point Security supplies authentic security hardware, gate automation, and surveillance equipment from trusted industry brands."}
          </p>
        </div>
      </section>

      <main className="max-w-screen-2xl mx-auto px-6 pt-12">
        {brands.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center">
            <span className="material-symbols-outlined text-5xl text-[#94A3B8] mb-3">sell</span>
            <h2 className="text-lg font-bold text-[#172033]">
              {isRtl ? "لا توجد علامات تجارية مضافة حالياً" : "No brands available yet"}
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              {isRtl
                ? "تصفح كتالوج المنتجات الكامل لاستكشاف جميع الحلول الأمنية."
                : "Browse our full product catalog to explore all available security equipment."}
            </p>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-[#0284C7] text-white text-xs font-bold rounded-xl"
            >
              {isRtl ? "تصفح المنتجات" : "Browse Products"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {brands.map((brand: any) => {
              const bTrans =
                brand.translations?.find((t: any) => t.locale === locale) ||
                brand.translations?.[0] ||
                {};
              const brandName = bTrans.name || brand.name || brand.slug;
              const brandDescription = bTrans.description || brand.description || "";
              const logoUrl = resolveStorefrontMediaUrl(
                brand.logoUrl || brand.rawLogoUrl || brand.logoId
              );
              const computedCount = products.filter(
                (p: any) =>
                  p.brandId === brand.id ||
                  p.brand?.id === brand.id ||
                  p.brand?.slug === brand.slug ||
                  p.brandSlug === brand.slug
              ).length;
              const brandProductCount =
                typeof brand.productCount === "number" && brand.productCount > 0
                  ? brand.productCount
                  : computedCount;

              return (
                <Link
                  key={brand.id}
                  href={`/${locale}/brands/${brand.slug}`}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between hover:border-[#0284C7] hover:shadow-md transition-all group"
                >
                  <div>
                    <div className="h-28 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center p-4 mb-5">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt={brandName}
                          className="max-h-20 max-w-[180px] object-contain group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <span className="text-xl font-extrabold text-[#172033] font-headline tracking-tight">
                          {brandName}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#172033] group-hover:text-[#0284C7] transition-colors font-headline">
                        {brandName}
                      </h2>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD]">
                        {brandProductCount} {isRtl ? "منتج" : "Products"}
                      </span>
                    </div>
                    {brandDescription && (
                      <p className="text-xs text-[#64748B] mt-2 line-clamp-3 leading-relaxed">
                        {brandDescription}
                      </p>
                    )}
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-bold text-[#0284C7]">
                    <span>{isRtl ? "عرض منتجات العلامة" : "View Brand Catalog"}</span>
                    <span className={`material-symbols-outlined text-sm ${isRtl ? "rotate-180" : ""}`}>
                      arrow_forward
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
