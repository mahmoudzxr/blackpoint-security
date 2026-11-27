import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
const { MeiliSearch } = require('meilisearch');

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: any = null;
  enabled = false;

  constructor() {
    const host = process.env.MEILISEARCH_HOST;
    const apiKey = process.env.MEILISEARCH_KEY;
    if (host) {
      try {
        this.client = new MeiliSearch({ host, apiKey });
        this.enabled = true;
        this.logger.log(`MeiliSearch client initialized at ${host}`);
      } catch (err: any) {
        this.logger.warn(`Failed to initialize MeiliSearch client: ${err.message}`);
        this.enabled = false;
      }
    } else {
      this.logger.log('MEILISEARCH_HOST not set, running search in database fallback mode');
    }
  }

  async onModuleInit() {
    if (this.enabled) {
      await this.initializeIndexes();
    }
  }

  private async initializeIndexes() {
    if (!this.client || !this.enabled) return;
    const settings = {
      filterableAttributes: ['category', 'brand', 'price', 'isFeatured', 'isNewArrival', 'isBestSeller', 'status'],
      sortableAttributes: ['price'],
    };
    try {
      const enIndex = this.client.index('products_en');
      await enIndex.updateSettings(settings);
      const arIndex = this.client.index('products_ar');
      await arIndex.updateSettings(settings);
      this.logger.log('MeiliSearch settings initialized for products_en and products_ar');
    } catch (err: any) {
      this.logger.warn(`MeiliSearch index settings update failed: ${err.message}`);
    }
  }

  async indexProduct(product: any) {
    if (!this.client || !this.enabled) return;
    try {
      const enDoc = this.buildSearchDocument(product, 'en');
      const arDoc = this.buildSearchDocument(product, 'ar');
      if (product.status === 'published' && !product.deletedAt) {
        await this.client.index('products_en').addDocuments([enDoc]);
        await this.client.index('products_ar').addDocuments([arDoc]);
      } else {
        await this.removeProduct(product.id);
      }
    } catch (err: any) {
      this.logger.error(`Failed to index product ${product.id}: ${err.message}`);
    }
  }

  async removeProduct(productId: string) {
    if (!this.client || !this.enabled) return;
    try {
      await this.client.index('products_en').deleteDocument(productId);
      await this.client.index('products_ar').deleteDocument(productId);
    } catch (err: any) {
      this.logger.debug(`Failed to delete product ${productId} from MeiliSearch: ${err.message}`);
    }
  }

  async searchProducts(query: string, locale: string, filters?: any) {
    if (!this.client || !this.enabled) return null;
    try {
      const indexName = locale === 'ar' ? 'products_ar' : 'products_en';
      const index = this.client.index(indexName);
      const filterArray: string[] = [];
      if (filters?.categorySlug) {
        filterArray.push(`category = "${filters.categorySlug}"`);
      }
      if (filters?.brandSlug) {
        filterArray.push(`brand = "${filters.brandSlug}"`);
      }
      if (filters?.status) {
        filterArray.push(`status = "${filters.status}"`);
      } else {
        filterArray.push('status = "published"');
      }
      if (filters?.minPrice !== undefined) {
        filterArray.push(`price >= ${filters.minPrice}`);
      }
      if (filters?.maxPrice !== undefined) {
        filterArray.push(`price <= ${filters.maxPrice}`);
      }
      if (filters?.isFeatured !== undefined) {
        filterArray.push(`isFeatured = ${filters.isFeatured}`);
      }
      if (filters?.isNewArrival !== undefined) {
        filterArray.push(`isNewArrival = ${filters.isNewArrival}`);
      }
      if (filters?.isBestSeller !== undefined) {
        filterArray.push(`isBestSeller = ${filters.isBestSeller}`);
      }
      const searchParams: any = {};
      if (filterArray.length > 0) {
        searchParams.filter = filterArray.join(' AND ');
      }
      const result = await index.search(query, searchParams);
      return result.hits;
    } catch (err: any) {
      this.logger.warn(`MeiliSearch query failed: ${err.message}, falling back to DB`);
      return null;
    }
  }

  private buildSearchDocument(product: any, locale: string) {
    let name = '';
    let description = '';
    if (Array.isArray(product.translations)) {
      const translation =
        product.translations.find((t: any) => t.locale === locale) ||
        product.translations.find((t: any) => t.locale === 'en') ||
        {};
      name = translation.name || '';
      description = translation.description || '';
    } else if (product.translations) {
      const translation = product.translations[locale] || product.translations['en'] || {};
      name = translation.name || '';
      description = translation.description || '';
    }
    return {
      id: product.id,
      slug: product.slug,
      locale,
      name,
      description,
      category: product.categorySlug || product.category?.slug || '',
      brand: product.brand?.slug || '',
      price: product.priceAmount || product.price || 0,
      currency: product.currencyCode || 'EGP',
      isFeatured: !!product.isFeatured,
      isNewArrival: !!product.isNewArrival,
      isBestSeller: !!product.isBestSeller,
      status: product.status || 'published',
    };
  }
}

