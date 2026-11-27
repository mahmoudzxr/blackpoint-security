export interface ProductTranslation {
  name: string;
  description: string;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Brand {
  id: string;
  slug: string;
  name?: string;
  description?: string | null;
  logoId?: string | null;
  logoUrl?: string | null;
  productCount?: number;
  translations?: Array<{
    locale: string;
    name: string;
    description?: string;
  }>;
}

export interface Product {
  id: string;
  slug: string;
  sku?: string | null;
  price: number;
  salePrice?: number | null;
  stockQuantity?: number;
  imageUrl: string;
  imageUrls?: string[];
  translations: Record<string, ProductTranslation>;
  specifications?: Record<string, any>;
  status?: "draft" | "published" | "archived";
  categorySlug: string;
  category?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFreeDelivery?: boolean;
  freeDelivery?: boolean;
  warrantyEn?: string | null;
  warrantyAr?: string | null;
  datasheetUrl?: string | null;
  brand?: Brand | null;
  brandSlug?: string | null;
  brandId?: string | null;
  brandLogoUrl?: string | null;
  createdAt?: string;
}
