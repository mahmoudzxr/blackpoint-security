import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBrandDto, UpdateBrandDto } from './dto';

@Injectable()
export class BrandsService {
  constructor(private prisma: PrismaService) { }

  private resolvePublicUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const apiHost = process.env.API_HOST || '';
    return `${apiHost}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private async enrichBrands(brands: any[]) {
    if (!brands || brands.length === 0) return [];

    // Collect UUID logoIds to resolve from MediaAsset if needed
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const assetIds = Array.from(
      new Set(
        brands
          .map((b) => b.logoId)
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

    // Count active published products per brand
    const productCounts = await this.prisma.product.groupBy({
      by: ['brandId'],
      where: {
        brandId: { in: brands.map((b) => b.id) },
        status: 'published',
        deletedAt: null,
      },
      _count: { id: true },
    });
    const countMap = new Map<string, number>();
    productCounts.forEach((row) => {
      if (row.brandId) countMap.set(row.brandId, row._count.id);
    });

    return brands.map((brand) => {
      let rawLogoPath: string | null = null;
      if (brand.logoId) {
        if (uuidRegex.test(brand.logoId)) {
          rawLogoPath = mediaMap.get(brand.logoId) ?? null;
        } else {
          rawLogoPath = brand.logoId;
        }
      }
      return {
        ...brand,
        logoUrl: this.resolvePublicUrl(rawLogoPath),
        rawLogoUrl: rawLogoPath,
        productCount: countMap.get(brand.id) ?? 0,
      };
    });
  }

  async findAll(nonEmpty = false) {
    const where: Record<string, any> = { deletedAt: null };
    if (nonEmpty) {
      const activeProducts = await this.prisma.product.findMany({
        where: { status: 'published', deletedAt: null },
        select: { brandId: true },
      });
      const activeBrandIds = new Set(
        activeProducts.map((p) => p.brandId).filter(Boolean),
      );
      where.id = { in: Array.from(activeBrandIds) };
    }
    const list = await this.prisma.brand.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    });
    return this.enrichBrands(list);
  }

  async findById(id: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!brand || brand.deletedAt) throw new NotFoundException('Brand not found');
    const [enriched] = await this.enrichBrands([brand]);
    return enriched;
  }

  async findBySlug(slugOrId: string) {
    let brand = await this.prisma.brand.findFirst({
      where: { slug: slugOrId, deletedAt: null },
      include: { translations: true },
    });
    if (!brand) {
      brand = await this.prisma.brand.findFirst({
        where: { id: slugOrId, deletedAt: null },
        include: { translations: true },
      });
    }
    if (!brand) throw new NotFoundException('Brand not found');
    const [enriched] = await this.enrichBrands([brand]);
    return enriched;
  }

  private async resolveLogoInput(logoId?: string | null, logoUrl?: string | null): Promise<string | null | undefined> {
    const candidate = logoUrl !== undefined ? logoUrl : logoId;
    if (candidate === undefined) return undefined;
    if (candidate === null || candidate === '') return null;

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(candidate)) {
      return candidate;
    }

    // Strip API_HOST if full URL was passed for local upload
    const apiHost = process.env.API_HOST || '';
    const normalizedUrl =
      apiHost && candidate.startsWith(apiHost)
        ? candidate.slice(apiHost.length)
        : candidate;

    // Look up or create a MediaAsset record so logoId can reference either MediaAsset ID or URL
    let asset = await this.prisma.mediaAsset.findFirst({
      where: { publicUrl: normalizedUrl },
    });
    if (!asset && normalizedUrl.startsWith('/uploads/')) {
      asset = await this.prisma.mediaAsset.create({
        data: {
          originalFilename: normalizedUrl.split('/').pop() || 'brand-logo',
          storageKey: normalizedUrl,
          publicUrl: normalizedUrl,
          mimeType: 'image/png',
          sizeBytes: 0,
        },
      });
    }
    return asset ? asset.id : normalizedUrl;
  }

  async create(dto: CreateBrandDto) {
    const resolvedLogoId = await this.resolveLogoInput(dto.logoId, dto.logoUrl);
    const created = await this.prisma.brand.create({
      data: {
        slug: dto.slug,
        sortOrder: dto.sortOrder ?? 0,
        logoId: resolvedLogoId ?? null,
        status: (dto.status as any) ?? 'published',
        translations: {
          create: dto.translations?.length
            ? dto.translations.map((t) => ({
              locale: t.locale,
              name: t.name,
              description: t.description ?? '',
            }))
            : [{ locale: 'ar', name: dto.slug, description: '' }],
        },
      },
      include: { translations: true },
    });
    const [enriched] = await this.enrichBrands([created]);
    return enriched;
  }

  async update(id: string, dto: UpdateBrandDto) {
    await this.findById(id);
    const { translations, logoUrl, ...rest } = dto;
    const data: Record<string, any> = {};
    if (rest.slug !== undefined) data.slug = rest.slug;
    if (rest.sortOrder !== undefined) data.sortOrder = rest.sortOrder;
    if (rest.logoId !== undefined || logoUrl !== undefined) {
      data.logoId = await this.resolveLogoInput(rest.logoId, logoUrl);
    }
    if (rest.status !== undefined) data.status = rest.status;
    if (translations) {
      data.translations = {
        deleteMany: {},
        create: translations.map((t) => ({
          locale: t.locale,
          name: t.name,
          description: t.description ?? '',
        })),
      };
    }
    const updated = await this.prisma.brand.update({
      where: { id },
      data,
      include: { translations: true },
    });
    const [enriched] = await this.enrichBrands([updated]);
    return enriched;
  }

  async remove(id: string, force = false) {
    await this.findById(id);
    const productCount = await this.prisma.product.count({
      where: { brandId: id, deletedAt: null },
    });
    if (productCount > 0 && !force) {
      throw new BadRequestException({
        error: 'HAS_PRODUCTS',
        message: `This brand is associated with ${productCount} products. Deleting it will also delete all of these products.`,
        count: productCount,
      });
    }
    if (productCount > 0 && force) {
      await this.prisma.product.updateMany({
        where: { brandId: id, deletedAt: null },
        data: { deletedAt: new Date(), status: 'deleted' },
      });
    }
    return this.prisma.brand.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
