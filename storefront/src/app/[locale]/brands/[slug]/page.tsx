import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";
import ProductCatalog from "@/components/ProductCatalog";
import { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

async function getBrandPageData(slug: string) {
  try {
    const [brandsRes, prodRes, catRes] = await Promise.all([
      fetch(`${API_BASE_URL}/v1/brands`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE_URL}/v1/products`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE_URL}/v1/categories?nonEmpty=true`, { next: { revalidate: 60 } }),
    ]);

    const brands = brandsRes.ok ? (await brandsRes.json()).data ?? [] : [];
    const products: Product[] = prodRes.ok ? (await prodRes.json()).data ?? [] : [];
    const categories = catRes.ok ? (await catRes.json()).data ?? [] : [];

    const brand = brands.find((b: any) => b.slug === slug);
    const brandProducts = products.filter(
      (p: any) =>
        p.brandSlug === slug ||
        p.brand?.slug === slug ||
        (brand && (p.brandId === brand.id || p.brand?.id === brand.id || p.brand === brand.name))
    );

    return { brand, brandProducts, categories, brands };
  } catch (err) {
    console.error("Failed to fetch brand page data:", err);
    return { brand: null, brandProducts: [], categories: [], brands: [] };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const { brand } = await getBrandPageData(slug);
  if (!brand) {
    return { title: "Brand Not Found | Black Point Security" };
  }
  const bTrans =
    brand.translations?.find((t: any) => t.locale === locale) ||
    brand.translations?.[0] ||
    {};
  const brandName = bTrans.name || brand.name || brand.slug;
  const brandDescription = bTrans.description || brand.description;

  return {
    title: `${brandName} Security Products | Black Point Security`,
    description:
      brandDescription ||
      `Browse authentic ${brandName} security systems, access control hardware, and surveillance products from Black Point Security.`,
  };
}

export default async function BrandDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const isRtl = locale === "ar";
  const { brand, brandProducts, categories } = await getBrandPageData(slug);

  if (!brand) {
    notFound();
  }

  const bTrans =
    brand.translations?.find((t: any) => t.locale === locale) ||
    brand.translations?.[0] ||
    {};
  const brandName = bTrans.name || brand.name || brand.slug;
  const brandDescription = bTrans.description || brand.description || "";
  const logoUrl = resolveStorefrontMediaUrl(
    brand.logoUrl || brand.rawLogoUrl || brand.logoId
  );

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* Brand Header */}
      <section className="bg-white border-b border-[#E2E8F0] py-12 px-6">
        <div className="max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-[#64748B] mb-6">
            <Link href={`/${locale}`} className="hover:text-[#0284C7]">
              {isRtl ? "الرئيسية" : "Home"}
            </Link>
            <span>/</span>
            <Link href={`/${locale}/brands`} className="hover:text-[#0284C7]">
              {isRtl ? "العلامات التجارية" : "Brands"}
            </Link>
            <span>/</span>
            <span className="text-[#172033] font-semibold">{brandName}</span>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-28 h-28 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center p-4 shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={brandName}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="text-xl font-extrabold text-[#172033] font-headline">
                    {brandName}
                  </span>
                )}
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#0284C7] bg-[#F0F9FF] px-3 py-1 rounded-full border border-[#BAE6FD] mb-2">
                  {isRtl ? "علامة تجارية" : "Official Brand Catalog"}
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold text-[#172033] font-headline">
                  {brandName}
                </h1>
                {brandDescription && (
                  <p className="text-sm text-[#64748B] mt-2 max-w-2xl leading-relaxed">
                    {brandDescription}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/${locale}/quote?brand=${encodeURIComponent(brandName)}`}
                className="px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors shadow-xs"
              >
                {isRtl ? "طلب عرض سعر لمنتجات العلامة" : `Request ${brandName} Quote`}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-screen-2xl mx-auto px-6 pt-10">
        <ProductCatalog
          products={brandProducts}
          categories={categories}
          brands={[brand]}
          locale={locale}
          initialCategory=""
          initialSearch=""
        />
      </main>
    </div>
  );
}
