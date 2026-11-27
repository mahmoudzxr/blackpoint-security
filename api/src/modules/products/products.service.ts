import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { SearchService } from '../search/search.service';
import { sanitizeHtml } from '../../common/utils/sanitizer';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private searchService: SearchService,
  ) {}

  private resolveImageUrl(url?: string | null) {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const apiHost = process.env.API_HOST || '';
    return `${apiHost}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private async resolveBrandLogosMap(brands: any[]) {
    const map = new Map<string, string | null>();
    if (!brands || brands.length === 0) return map;
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const assetIds = Array.from(
      new Set(
        brands
          .map((b) => b?.logoId)
          .filter((id): id is string => typeof id === 'string' && uuidRegex.test(id)),
      ),
    );
    const mediaMap = new Map<string, string>();
    if (assetIds.length > 0) {
      const assets = await this.prisma.mediaAsset.findMany({
        where: { id: { in: assetIds } },
        select: { id: true, publicUrl: true },
      });
      assets.forEach((a) => {
        if (a.publicUrl) mediaMap.set(a.id, a.publicUrl);
      });
    }
    for (const b of brands) {
      if (!b || !b.id) continue;
      if (!b.logoId) {
        map.set(b.id, null);
      } else if (uuidRegex.test(b.logoId)) {
        map.set(b.id, this.resolveImageUrl(mediaMap.get(b.logoId) ?? null));
      } else {
        map.set(b.id, this.resolveImageUrl(b.logoId));
      }
    }
    return map;
  }

  private mapProduct(
    product: any,
    includeAdminFields = false,
    brandLogoMap?: Map<string, string | null>,
  ) {
    if (!product) return null;
    const imageUrl = this.resolveImageUrl(
      product.images?.[0]?.mediaAsset?.publicUrl,
    );
    const imageUrls: string[] = [];
    if (Array.isArray(product.images)) {
      product.images.slice(0, 12).forEach((img: any) => {
        const url = this.resolveImageUrl(img?.mediaAsset?.publicUrl);
        if (url) imageUrls.push(url);
      });
    }
    const translationsRecord: Record<string, any> = {};
    if (Array.isArray(product.translations)) {
      product.translations.forEach((t: any) => {
        translationsRecord[t.locale] = {
          name: t.name,
          description: t.description,
          shortDescription: t.shortDescription,
          details: t.details,
        };
      });
    }

    let brandWithLogo = product.brand;
    if (product.brand) {
      const resolvedLogoUrl = brandLogoMap
        ? brandLogoMap.get(product.brand.id) ?? null
        : product.brand.logoId && !/^[0-9a-f-]{36}$/i.test(product.brand.logoId)
          ? this.resolveImageUrl(product.brand.logoId)
          : null;
      brandWithLogo = {
        ...product.brand,
        logoUrl: resolvedLogoUrl,
      };
    }

    const result: any = {
      id: product.id,
      sku: product.sku,
      slug: product.slug,
      price: product.priceAmount,
      salePrice: product.salePriceAmount,
      currencyCode: product.currencyCode,
      stockQuantity: product.stockQuantity,
      status: product.status,
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isFreeDelivery: product.isFreeDelivery,
      specifications: product.specifications,
      categorySlug: product.category?.slug || null,
      brandId: product.brandId || product.brand?.id || null,
      imageUrl,
      imageUrls,
      translations: translationsRecord,
      category: product.category,
      brand: brandWithLogo,
      images: product.images,
      createdAt: product.createdAt,
      createdBy: product.createdBy
        ? {
            id: product.createdBy.id,
            email: product.createdBy.email,
            fullName: product.createdBy.fullName,
          }
        : null,
    };
    if (includeAdminFields) {
      const missingFields: string[] = [];
      if (!product.category) missingFields.push('category');
      if (!product.brand && !product.brandId) missingFields.push('brand');
      if (!product.images || product.images.length === 0)
        missingFields.push('images');
      if (!translationsRecord.en?.name) missingFields.push('name_en');
      if (!translationsRecord.ar?.name) missingFields.push('name_ar');
      if (!translationsRecord.en?.description)
        missingFields.push('description_en');
      if (!translationsRecord.ar?.description)
        missingFields.push('description_ar');
      result.missingFields = missingFields;
    }
    return result;
  }

  async findPublished(filters?: {
    categorySlug?: string;
    brandSlug?: string;
    search?: string;
    locale?: string;
    sort?: string;
  }) {
    if (filters?.search && this.searchService.enabled) {
      const locale = filters.locale || 'en';
      const hits = await this.searchService.searchProducts(
        filters.search,
        locale,
        {
          categorySlug: filters.categorySlug,
        },
      );
      if (hits) {
        if (hits.length === 0) return [];
        const ids = hits.map((hit: any) => hit.id);
        const list = await this.prisma.product.findMany({
          where: {
            id: { in: ids },
            status: 'published',
            deletedAt: null,
          },
          include: {
            translations: true,
            images: {
              include: { mediaAsset: true },
              orderBy: { sortOrder: 'asc' },
            },
            category: { include: { translations: true } },
            brand: { include: { translations: true } },
          },
        });
        const brandLogoMap = await this.resolveBrandLogosMap(
          list.map((p) => p.brand).filter(Boolean),
        );
        const sortedList = ids
          .map((id: string) => list.find((p) => p.id === id))
          .filter(Boolean);
        return sortedList.map((product) =>
          this.mapProduct(product, false, brandLogoMap),
        );
      }
    }
    const where: any = {
      status: 'published',
      deletedAt: null,
    };
    if (filters?.categorySlug) {
      where.category = { slug: filters.categorySlug };
    }
    if (filters?.brandSlug) {
      where.brand = { slug: filters.brandSlug };
    }
    if (filters?.search) {
      where.OR = [
        {
          translations: {
            some: { name: { contains: filters.search }, locale: 'en' },
          },
        },
        {
          translations: {
            some: { name: { contains: filters.search }, locale: 'ar' },
          },
        },
        { sku: { contains: filters.search } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (filters?.sort === 'price_asc') {
      orderBy = { priceAmount: 'asc' };
    } else if (filters?.sort === 'price_desc') {
      orderBy = { priceAmount: 'desc' };
    } else if (filters?.sort === 'popular') {
      orderBy = [{ isBestSeller: 'desc' }, { createdAt: 'desc' }];
    }

    const list = await this.prisma.product.findMany({
      where,
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
      },
      orderBy,
    });
    const brandLogoMap = await this.resolveBrandLogosMap(
      list.map((p) => p.brand).filter(Boolean),
    );
    return list.map((product) =>
      this.mapProduct(product, false, brandLogoMap),
    );
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, status: 'published', deletedAt: null },
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    const brandLogoMap = await this.resolveBrandLogosMap(
      product.brand ? [product.brand] : [],
    );
    return this.mapProduct(product, false, brandLogoMap);
  }

  async findBestSellers() {
    // 1. Check actual order item sales volume first
    let topOrderedIds: string[] = [];
    try {
      const grouped = await this.prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 8,
      });
      topOrderedIds = grouped
        .map((g) => g.productId)
        .filter((id): id is string => Boolean(id));
    } catch {
      // Safe fallback if orderItem table is empty or mocked in unit tests
    }

    const collected: any[] = [];
    const seenIds = new Set<string>();

    if (topOrderedIds.length > 0) {
      const orderedProducts = await this.prisma.product.findMany({
        where: {
          id: { in: topOrderedIds },
          status: 'published',
          deletedAt: null,
        },
        include: {
          translations: true,
          images: {
            include: { mediaAsset: true },
            orderBy: { sortOrder: 'asc' },
          },
          category: { include: { translations: true } },
          brand: { include: { translations: true } },
        },
      });
      for (const id of topOrderedIds) {
        const match = orderedProducts.find((p) => p.id === id);
        if (match && !seenIds.has(match.id)) {
          seenIds.add(match.id);
          collected.push(match);
        }
      }
    }

    if (collected.length < 8) {
      const flagged = await this.prisma.product.findMany({
        where: {
          status: 'published',
          deletedAt: null,
          isBestSeller: true,
          ...(seenIds.size > 0 ? { id: { notIn: Array.from(seenIds) } } : {}),
        },
        include: {
          translations: true,
          images: {
            include: { mediaAsset: true },
            orderBy: { sortOrder: 'asc' },
          },
          category: { include: { translations: true } },
          brand: { include: { translations: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 8 - collected.length,
      });
      for (const p of flagged) {
        if (!seenIds.has(p.id)) {
          seenIds.add(p.id);
          collected.push(p);
        }
      }
    }

    if (collected.length === 0) {
      const fallback = await this.prisma.product.findMany({
        where: { status: 'published', deletedAt: null },
        include: {
          translations: true,
          images: {
            include: { mediaAsset: true },
            orderBy: { sortOrder: 'asc' },
          },
          category: { include: { translations: true } },
          brand: { include: { translations: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 8,
      });
      const brandLogoMap = await this.resolveBrandLogosMap(
        fallback.map((p) => p.brand).filter(Boolean),
      );
      return fallback.map((p) => this.mapProduct(p, false, brandLogoMap));
    }

    const brandLogoMap = await this.resolveBrandLogosMap(
      collected.map((p) => p.brand).filter(Boolean),
    );
    return collected.map((p) => this.mapProduct(p, false, brandLogoMap));
  }

  async findAllAdmin() {
    const list = await this.prisma.product.findMany({
      where: { deletedAt: null },
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
        createdBy: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    const brandLogoMap = await this.resolveBrandLogosMap(
      list.map((p) => p.brand).filter(Boolean),
    );
    return list.map((p) => this.mapProduct(p, true, brandLogoMap));
  }

  async findByIdAdmin(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
        createdBy: true,
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    const brandLogoMap = await this.resolveBrandLogosMap(
      product.brand ? [product.brand] : [],
    );
    return this.mapProduct(product, true, brandLogoMap);
  }

  private async resolveOrCreateMediaAsset(url: string) {
    const apiHost = process.env.API_HOST || '';
    const normalizedUrl =
      apiHost && url.startsWith(apiHost) ? url.slice(apiHost.length) : url;
    let asset = await this.prisma.mediaAsset.findFirst({
      where: { publicUrl: normalizedUrl },
    });
    if (!asset) {
      asset = await this.prisma.mediaAsset.create({
        data: {
          originalFilename: normalizedUrl.split('/').pop() || 'image',
          storageKey: normalizedUrl,
          publicUrl: normalizedUrl,
          mimeType: 'image/jpeg',
          sizeBytes: 0,
        },
      });
    }
    return asset;
  }

  async create(data: any, adminId?: string) {
    const {
      imageUrl,
      imageUrls,
      categorySlug,
      brandId,
      translations,
      price,
      salePrice,
      ...rest
    } = data;
    const allImageUrls: string[] = [];
    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      imageUrls.slice(0, 12).forEach((u) => {
        if (u) allImageUrls.push(u);
      });
    } else if (imageUrl) {
      allImageUrls.push(imageUrl);
    }

    const priceAmount = price ?? rest.priceAmount;
    const salePriceAmount = salePrice ?? rest.salePriceAmount;
    const createData: any = {
      ...rest,
      priceAmount: typeof priceAmount === 'number' ? priceAmount : 0,
      salePriceAmount:
        typeof salePriceAmount === 'number' ? salePriceAmount : null,
    };

    if (adminId) {
      createData.createdBy = { connect: { id: adminId } };
    }
    if (categorySlug) {
      createData.category = { connect: { slug: categorySlug } };
    }
    if (brandId) {
      createData.brand = { connect: { id: brandId } };
    }
    if (translations) {
      if (Array.isArray(translations.create)) {
        createData.translations = {
          create: translations.create.map((t: any) => ({
            locale: t.locale,
            name: t.name,
            description: sanitizeHtml(t.description || ''),
            shortDescription: sanitizeHtml(
              t.shortDescription || t.description || '',
            ),
            details: sanitizeHtml(t.details || ''),
          })),
        };
      } else {
        const list: any[] = [];
        Object.keys(translations).forEach((locale) => {
          list.push({
            locale,
            name: translations[locale].name,
            description: sanitizeHtml(translations[locale].description || ''),
            shortDescription: sanitizeHtml(
              translations[locale].shortDescription ||
                translations[locale].description ||
                '',
            ),
            details: sanitizeHtml(translations[locale].details || ''),
          });
        });
        createData.translations = {
          createMany: {
            data: list,
          },
        };
      }
    }

    const product = await this.prisma.product.create({
      data: createData,
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
        createdBy: true,
      },
    });

    for (let i = 0; i < allImageUrls.length; i++) {
      const asset = await this.resolveOrCreateMediaAsset(allImageUrls[i]);
      await this.prisma.productImage.create({
        data: {
          productId: product.id,
          mediaAssetId: asset.id,
          sortOrder: i,
          isFeatured: i === 0,
        },
      });
    }

    const fullProduct = await this.prisma.product.findUnique({
      where: { id: product.id },
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
        createdBy: true,
      },
    });

    this.searchService.indexProduct(fullProduct).catch((err) => {
      this.logger?.warn?.(`Search indexing failed in create: ${err.message}`);
    });
    this.auditService.log({
      action: 'create',
      entityType: 'product',
      entityId: product.id,
      afterData: data,
    });
    const brandLogoMap = await this.resolveBrandLogosMap(
      fullProduct?.brand ? [fullProduct.brand] : [],
    );
    return this.mapProduct(fullProduct, true, brandLogoMap);
  }

  async update(id: string, data: any) {
    const existing = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) throw new NotFoundException('Product not found');

    const {
      imageUrl,
      imageUrls,
      categorySlug,
      brandId,
      translations,
      price,
      salePrice,
      ...rest
    } = data;
    const updateData: any = { ...rest };
    if (price !== undefined) updateData.priceAmount = price;
    if (salePrice !== undefined) updateData.salePriceAmount = salePrice;
    if (categorySlug) {
      updateData.category = { connect: { slug: categorySlug } };
    }
    if (brandId !== undefined) {
      updateData.brand =
        brandId === null || brandId === ''
          ? { disconnect: true }
          : { connect: { id: brandId } };
    }
    if (translations) {
      await this.prisma.productTranslation.deleteMany({
        where: { productId: id },
      });
      if (Array.isArray(translations.create)) {
        updateData.translations = {
          create: translations.create.map((t: any) => ({
            locale: t.locale,
            name: t.name,
            description: sanitizeHtml(t.description || ''),
            shortDescription: sanitizeHtml(
              t.shortDescription || t.description || '',
            ),
            details: sanitizeHtml(t.details || ''),
          })),
        };
      } else {
        const list: any[] = [];
        Object.keys(translations).forEach((locale) => {
          list.push({
            locale,
            name: translations[locale].name,
            description: sanitizeHtml(translations[locale].description || ''),
            shortDescription: sanitizeHtml(
              translations[locale].shortDescription ||
                translations[locale].description ||
                '',
            ),
            details: sanitizeHtml(translations[locale].details || ''),
          });
        });
        updateData.translations = {
          createMany: {
            data: list,
          },
        };
      }
    }

    const hasImageUrlsField = imageUrls !== undefined;
    const hasImageUrlField = imageUrl !== undefined;
    if (hasImageUrlsField || hasImageUrlField) {
      await this.prisma.productImage.deleteMany({ where: { productId: id } });
      const allImageUrls: string[] = [];
      if (hasImageUrlsField && Array.isArray(imageUrls)) {
        imageUrls.slice(0, 12).forEach((u) => {
          if (u) allImageUrls.push(u);
        });
      } else if (hasImageUrlField && imageUrl) {
        allImageUrls.push(imageUrl);
      }
      for (let i = 0; i < allImageUrls.length; i++) {
        const asset = await this.resolveOrCreateMediaAsset(allImageUrls[i]);
        await this.prisma.productImage.create({
          data: {
            productId: id,
            mediaAssetId: asset.id,
            sortOrder: i,
            isFeatured: i === 0,
          },
        });
      }
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        translations: true,
        images: {
          include: { mediaAsset: true },
          orderBy: { sortOrder: 'asc' },
        },
        category: { include: { translations: true } },
        brand: { include: { translations: true } },
        createdBy: true,
      },
    });

    this.searchService.indexProduct(product).catch((err) => {
      this.logger.warn(`Search indexing failed in update: ${err.message}`);
    });
    this.auditService.log({
      action: 'update',
      entityType: 'product',
      entityId: id,
      beforeData: existing,
      afterData: data,
    });
    const brandLogoMap = await this.resolveBrandLogosMap(
      product.brand ? [product.brand] : [],
    );
    return this.mapProduct(product, true, brandLogoMap);
  }

  async softDelete(id: string) {
    const existing = await this.prisma.product.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) throw new NotFoundException('Product not found');
    const product = await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'deleted' },
    });
    this.searchService.removeProduct(id).catch((err) => {
      this.logger.warn(`Search removal failed in softDelete: ${err.message}`);
    });
    this.auditService.log({
      action: 'delete',
      entityType: 'product',
      entityId: id,
      beforeData: existing,
    });
    return product;
  }
}
