import React from "react";
import { getTranslation } from "@/lib/translations";
import { Product } from "@/lib/types";
import ProductCatalog from "@/components/ProductCatalog";
import { API_BASE_URL } from "@/lib/api";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; search?: string }>;
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category, search } = await searchParams;
  const t = getTranslation(locale);

  let products: Product[] = [];
  let apiCategories: any[] = [];
  let apiBrands: any[] = [];

  try {
    const [prodRes, catRes, brandRes] = await Promise.all([
      fetch(`${API_BASE_URL}/v1/products`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE_URL}/v1/categories?nonEmpty=true`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE_URL}/v1/brands?nonEmpty=true`, { next: { revalidate: 60 } })
    ]);

    if (prodRes.ok) {
      const body = await prodRes.json();
      products = body.data ?? [];
    }
    if (catRes.ok) {
      const body = await catRes.json();
      apiCategories = body.data ?? [];
    }
    if (brandRes.ok) {
      const body = await brandRes.json();
      apiBrands = body.data ?? [];
    }
  } catch (err) {
    console.error("Failed to fetch products, categories, or brands:", err);
  }

  return (
    <main className="py-12 px-6 max-w-screen-2xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <h1 className="text-3xl font-bold font-headline text-on-surface flex items-center gap-2">
          <span className="w-2 h-8 bg-primary rounded-md"></span>
          {t.products}
        </h1>
      </div>

      <ProductCatalog
        products={products}
        categories={apiCategories}
        brands={apiBrands}
        locale={locale}
        initialCategory={category || ""}
        initialSearch={search || ""}
      />
    </main>
  );
}
