import React from "react";
import ProductActions from "@/components/ProductActions";
import { getTranslation } from "@/lib/translations";
import { Product } from "@/lib/types";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import { notFound } from "next/navigation";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";
import ProductImageGallery from "@/components/ProductImageGallery";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;

  let product: Product | null = null;
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/${slug}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      product = body.data ?? body ?? null;
    }
  } catch (err) {
    console.error("Failed to fetch product:", err);
  }

  if (!product) {
    notFound();
  }

  const translation = product.translations[locale as "en" | "ar"] || product.translations.en;

  let seo: any = null;
  try {
    const seoRes = await fetch(
      `${API_BASE_URL}/v1/seo/product/${product.id}?locale=${locale}`,
      { next: { revalidate: 60 } }
    );
    if (seoRes.ok) {
      const seoBody = await seoRes.json();
      seo = seoBody.data ?? seoBody;
    }
  } catch (err) {
    console.error("Failed to fetch product SEO metadata:", err);
  }

  const title =
    seo?.metaTitle || translation.metaTitle || `${translation.name} | Black Point Security`;
  const description =
    seo?.metaDescription ||
    translation.metaDescription ||
    translation.description?.slice(0, 155);
  const robots = seo?.robots || "index, follow";
  const canonicalUrl = seo?.canonicalUrl || `/${locale}/products/${slug}`;
  const ogTitle = seo?.ogTitle || title;
  const ogDescription = seo?.ogDescription || description;
  const keywords = seo?.focusKeyword
    ? seo.focusKeyword.split(",").map((k: string) => k.trim())
    : undefined;

  return {
    title,
    description,
    keywords,
    robots,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "en-US": `/en/products/${slug}`,
        "ar-EG": `/ar/products/${slug}`,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: resolveStorefrontMediaUrl(product.imageUrl) || "/logo.png",
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const t = getTranslation(locale);
  const isAr = locale === "ar";

  let product: Product | null = null;
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/${slug}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      product = body.data ?? body ?? null;
    }
  } catch (err) {
    console.error("Failed to fetch product:", err);
  }

  if (!product) {
    notFound();
  }

  let seo: any = null;
  try {
    const seoRes = await fetch(
      `${API_BASE_URL}/v1/seo/product/${product.id}?locale=${locale}`,
      { next: { revalidate: 60 } }
    );
    if (seoRes.ok) {
      const seoBody = await seoRes.json();
      seo = seoBody.data ?? seoBody;
    }
  } catch (err) {
    console.error("Failed to fetch product SEO inside component:", err);
  }

  let similarProducts: Product[] = [];
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      const allProducts: Product[] = body.data ?? [];
      similarProducts = allProducts
        .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
        .slice(0, 3);
    }
  } catch (err) {
    console.error("Failed to fetch similar products:", err);
  }

  let bestSellers: Product[] = [];
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/best-sellers?limit=3`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const body = await res.json();
      bestSellers = (body.data ?? []).filter((p: Product) => p.id !== product.id).slice(0, 3);
    }
  } catch (err) {
    console.error("Failed to fetch best sellers:", err);
  }

  const translation = product.translations[locale as "en" | "ar"] || product.translations.en;
  const specs = Array.isArray(product.specifications?.[locale as "en" | "ar"])
    ? product.specifications?.[locale as "en" | "ar"]
    : Array.isArray(product.specifications?.en)
    ? product.specifications?.en
    : [];
  const meta = product.specifications?.meta || {};

  const warrantyText =
    (isAr ? meta.warrantyAr || meta.warrantyEn : meta.warrantyEn || meta.warrantyAr) ||
    (isAr ? "ضمان شامل لمدة 12 شهراً" : "12-Month Official Warranty");
  const datasheetUrl = meta.datasheetUrl ? resolveStorefrontMediaUrl(meta.datasheetUrl) : "";

  const imageUrls =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
      ? [product.imageUrl]
      : [];

  const brandName =
    product.brand?.translations?.find((tr: any) => tr.locale === locale)?.name ||
    product.brand?.translations?.[0]?.name ||
    product.brand?.slug;

  const isInStock = (product.stockQuantity ?? 1) > 0;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: translation.name,
    description: translation.description,
    sku: product.sku || product.slug,
    image: imageUrls.map((u) => resolveStorefrontMediaUrl(u)),
    ...(brandName
      ? {
          brand: {
            "@type": "Brand",
            name: brandName,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.salePrice || product.price,
      availability: isInStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t.home,
        item: `https://blackpointsec.com/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t.products,
        item: `https://blackpointsec.com/${locale}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: translation.name,
        item: `https://blackpointsec.com/${locale}/products/${product.slug}`,
      },
    ],
  };

  return (
    <div className="bg-surface min-h-screen pb-20 font-body text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main className="max-w-7xl mx-auto px-6 pt-28">
        {/* Breadcrumb */}
        <nav
          className={`mb-8 flex flex-wrap items-center gap-2 text-xs ${
            isAr ? "justify-end" : "justify-start"
          }`}
        >
          <Link
            href={`/${locale}`}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            {t.home}
          </Link>
          <span className="text-outline-variant">/</span>
          <Link
            href={`/${locale}/products`}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            {t.products}
          </Link>
          <span className="text-outline-variant">/</span>
          <Link
            href={`/${locale}/products?category=${product.categorySlug}`}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            {product.categorySlug}
          </Link>
          <span className="text-outline-variant">/</span>
          <span className="text-primary font-bold">{translation.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Product Image Gallery */}
          <div className="space-y-6">
            <ProductImageGallery
              imageUrls={imageUrls}
              productName={translation.name}
              hasSalePrice={!!product.salePrice}
            />
          </div>

          {/* Product Info */}
          <div className={`space-y-6 ${isAr ? "text-right" : "text-left"}`}>
            {/* Category, Brand & Availability Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/${locale}/products?category=${product.categorySlug}`}
                className="px-3.5 py-1.5 bg-primary/10 rounded-full text-primary text-xs font-bold uppercase tracking-wider hover:bg-primary/20 transition-colors"
              >
                {product.categorySlug}
              </Link>

              {product.brand && (
                <Link
                  href={`/${locale}/brands/${product.brand.slug}`}
                  className="px-3.5 py-1.5 bg-secondary border border-outline-variant rounded-full text-xs font-bold text-on-surface hover:border-primary flex items-center gap-2 transition-colors"
                >
                  {product.brand.logoUrl && (
                    <img
                      src={resolveStorefrontMediaUrl(product.brand.logoUrl)}
                      alt={brandName || "Brand"}
                      className="h-4 w-auto max-w-[60px] object-contain"
                    />
                  )}
                  <span>{brandName}</span>
                </Link>
              )}

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                  isInStock
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {isInStock
                  ? isAr
                    ? "متوفر بالمخزون"
                    : "In Stock"
                  : isAr
                  ? "متاح بالطلب"
                  : "Available on Order"}
              </span>

              {product.sku && (
                <span className="text-xs font-mono text-on-surface-variant">
                  SKU: {product.sku}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-4xl font-black text-on-surface leading-tight font-headline">
              {translation.name}
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed whitespace-pre-line">
              {translation.description}
            </p>

            {/* Client Add to Cart, Buy Now, Request Quote & WhatsApp */}
            <ProductActions product={product} locale={locale} />

            {/* Datasheet Download Button */}
            {datasheetUrl && (
              <div className="pt-2">
                <a
                  href={datasheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary border border-outline-variant hover:border-primary text-xs font-bold text-on-surface hover:text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-base text-primary">
                    picture_as_pdf
                  </span>
                  <span>
                    {isAr
                      ? "تحميل الكتالوج والمواصفات الفنية (PDF)"
                      : "Download Technical Datasheet (PDF)"}
                  </span>
                </a>
              </div>
            )}

            {/* Trust & Warranty Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="bg-secondary border border-outline-variant rounded-2xl p-5">
                <span className="material-symbols-outlined text-primary text-2xl mb-1.5">
                  verified_user
                </span>
                <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider mb-0.5">
                  {isAr ? "مستوى الاعتمادية" : "Equipment Grade"}
                </p>
                <p className="text-on-surface font-bold text-xs">
                  {isAr
                    ? "درجة تجارية وصناعية معتمدة"
                    : "Commercial & Industrial Grade"}
                </p>
              </div>
              <div className="bg-secondary border border-outline-variant rounded-2xl p-5">
                <span className="material-symbols-outlined text-primary text-2xl mb-1.5">
                  workspace_premium
                </span>
                <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider mb-0.5">
                  {isAr ? "الضمان والدعم" : "Warranty Coverage"}
                </p>
                <p className="text-on-surface font-bold text-xs">{warrantyText}</p>
              </div>
            </div>

            {/* Technical Specifications */}
            {specs && specs.length > 0 && (
              <div className="pt-6 border-t border-outline-variant space-y-4">
                <h3 className="text-base font-bold text-on-surface flex items-center gap-2 font-headline">
                  <span className="material-symbols-outlined text-primary text-base">
                    list_alt
                  </span>
                  {t.specs}
                </h3>
                <div className="border border-outline-variant rounded-2xl overflow-hidden bg-white text-xs shadow-2xs">
                  <table className="min-w-full divide-y divide-outline-variant">
                    <tbody className="divide-y divide-outline-variant">
                      {specs.map((spec: any, index: number) => (
                        <tr key={index} className="hover:bg-secondary/60 transition-colors">
                          <td className="px-4 py-3 font-bold text-on-surface w-1/3 bg-secondary/40 border-r border-outline-variant">
                            {spec.key}
                          </td>
                          <td className="px-4 py-3 text-on-surface-variant">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Similar Products section */}
        {similarProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-outline-variant">
            <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-8 font-headline">
              {isAr ? "منتجات مشابهة" : "Related Security Products"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProducts.map((p) => {
                const trans = p.translations[locale as "en" | "ar"] || p.translations.en;
                return (
                  <div
                    key={p.id}
                    className="bg-white border border-outline-variant hover:border-primary rounded-2xl p-5 group transition-all flex flex-col justify-between shadow-2xs hover:shadow-md"
                  >
                    <Link href={`/${locale}/products/${p.slug}`} className="cursor-pointer">
                      <div className="aspect-square rounded-xl overflow-hidden bg-secondary border border-outline-variant mb-4 flex items-center justify-center p-4">
                        {p.imageUrl ? (
                          <img
                            src={resolveStorefrontMediaUrl(p.imageUrl)}
                            alt={trans.name}
                            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full border-2 border-primary/20 flex items-center justify-center text-primary text-base font-bold">
                            BP
                          </div>
                        )}
                      </div>
                      <h3 className="font-bold text-on-surface text-sm group-hover:text-primary transition-colors line-clamp-1">
                        {trans.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">
                        {trans.description}
                      </p>
                    </Link>
                    <div className="mt-4 pt-4 border-t border-outline-variant flex justify-between items-center">
                      <span className="text-sm font-bold text-primary font-mono">
                        {p.salePrice || p.price} {t.currency}
                      </span>
                      <div className="flex gap-2">
                        <Link
                          href={`/${locale}/products/${p.slug}`}
                          className="bg-secondary border border-outline-variant text-on-surface font-bold p-2.5 rounded-xl text-xs flex items-center justify-center hover:border-primary hover:text-primary transition-all"
                        >
                          <span className="material-symbols-outlined text-sm">visibility</span>
                        </Link>
                        <AddToCartButton product={p} locale={locale} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Best Sellers section */}
        {bestSellers.length > 0 && (
          <div className="mt-16 pt-12 border-t border-outline-variant">
            <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-8 font-headline">
              {isAr ? "الأكثر مبيعاً" : "Best Sellers"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestSellers.map((p) => {
                const trans = p.translations[locale as "en" | "ar"] || p.translations.en;
                return (
                  <div
                    key={p.id}
                    className="bg-white border border-outline-variant hover:border-primary rounded-2xl p-5 group transition-all flex flex-col justify-between shadow-2xs hover:shadow-md"
                  >
                    <Link href={`/${locale}/products/${p.slug}`} className="cursor-pointer">
                      <div className="aspect-square rounded-xl overflow-hidden bg-secondary border border-outline-variant mb-4 flex items-center justify-center p-4">
                        {p.imageUrl ? (
                          <img
                            src={resolveStorefrontMediaUrl(p.imageUrl)}
                            alt={trans.name}
                            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full border-2 border-primary/20 flex items-center justify-center text-primary text-base font-bold">
                            BP
                          </div>
                        )}
                      </div>
                      <h3 className="font-bold text-on-surface text-sm group-hover:text-primary transition-colors line-clamp-1">
                        {trans.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">
                        {trans.description}
                      </p>
                    </Link>
                    <div className="mt-4 pt-4 border-t border-outline-variant flex justify-between items-center">
                      <span className="text-sm font-bold text-primary font-mono">
                        {p.salePrice || p.price} {t.currency}
                      </span>
                      <div className="flex gap-2">
                        <Link
                          href={`/${locale}/products/${p.slug}`}
                          className="bg-secondary border border-outline-variant text-on-surface font-bold p-2.5 rounded-xl text-xs flex items-center justify-center hover:border-primary hover:text-primary transition-all"
                        >
                          <span className="material-symbols-outlined text-sm">visibility</span>
                        </Link>
                        <AddToCartButton product={p} locale={locale} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {seo?.schemaJson && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html:
              typeof seo.schemaJson === "string"
                ? seo.schemaJson
                : JSON.stringify(seo.schemaJson),
          }}
        />
      )}
    </div>
  );
}
