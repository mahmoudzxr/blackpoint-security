import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { sanitizeHtml } from '../../common/utils/sanitizer';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(nonEmpty = false) {
    const where: Record<string, any> = { deletedAt: null };
    if (nonEmpty) {
      const activeProducts = await this.prisma.product.findMany({
        where: { status: 'published', deletedAt: null },
        select: { categoryId: true },
      });
      const activeCategoryIds = new Set(
        activeProducts.map((p) => p.categoryId).filter(Boolean),
      );
      where.id = { in: Array.from(activeCategoryIds) };
    }
    return this.prisma.category.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    });
  }

  async findTree(nonEmpty = false) {
    const all = await this.prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: { translations: true },
    });
    let activeCategoryIds: Set<string | null> | null = null;
    if (nonEmpty) {
      const activeProducts = await this.prisma.product.findMany({
        where: { status: 'published', deletedAt: null },
        select: { categoryId: true },
      });
      activeCategoryIds = new Set(
        activeProducts.map((p) => p.categoryId).filter(Boolean),
      );
    }
    return this.buildTree(all, activeCategoryIds);
  }

  private buildTree(
    items: any[],
    activeCategoryIds: Set<string | null> | null = null,
    parentId: string | null = null,
  ): any[] {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => {
        const children = this.buildTree(items, activeCategoryIds, item.id);
        return {
          ...item,
          children,
        };
      })
      .filter((item) => {
        if (!activeCategoryIds) return true;
        return item.children.length > 0 || activeCategoryIds.has(item.id);
      });
  }

  async findById(id: string) {
    const cat = await this.prisma.category.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async create(dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        slug: dto.slug,
        parentId: dto.parentId ?? null,
        sortOrder: dto.sortOrder ?? 0,
        imageId: dto.imageId ?? null,
        status: (dto.status as any) ?? 'published',
        translations: {
          create: dto.translations?.length
            ? dto.translations.map((t) => ({
                locale: t.locale,
                name: t.name,
                description: sanitizeHtml(t.description ?? ''),
                seoTitle: t.seoTitle ?? null,
                seoDescription: t.seoDescription ?? null,
              }))
            : [{ locale: 'ar', name: dto.slug, description: '' }],
        },
      },
      include: { translations: true },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findById(id);
    const { translations, ...rest } = dto;
    const data: Record<string, any> = {};
    if (rest.slug !== undefined) data.slug = rest.slug;
    if (rest.sortOrder !== undefined) data.sortOrder = rest.sortOrder;
    if (rest.imageId !== undefined) data.imageId = rest.imageId;
    if (rest.status !== undefined) data.status = rest.status;
    if (rest.parentId !== undefined) {
      data.parent =
        rest.parentId === null
          ? { disconnect: true }
          : { connect: { id: rest.parentId } };
    }
    if (translations) {
      data.translations = {
        deleteMany: {},
        create: translations.map((t) => ({
          locale: t.locale,
          name: t.name,
          description: sanitizeHtml(t.description ?? ''),
          seoTitle: t.seoTitle ?? null,
          seoDescription: t.seoDescription ?? null,
        })),
      };
    }
    return this.prisma.category.update({
      where: { id },
      data,
      include: { translations: true },
    });
  }

  async remove(id: string, force = false) {
    await this.findById(id);
    const categoryIds = [id];
    const children = await this.prisma.category.findMany({
      where: { parentId: id, deletedAt: null },
    });
    for (const child of children) {
      categoryIds.push(child.id);
      const subChildren = await this.prisma.category.findMany({
        where: { parentId: child.id, deletedAt: null },
      });
      for (const sub of subChildren) {
        categoryIds.push(sub.id);
      }
    }
    const productCount = await this.prisma.product.count({
      where: { categoryId: { in: categoryIds }, deletedAt: null },
    });
    if (productCount > 0 && !force) {
      throw new BadRequestException({
        error: 'HAS_PRODUCTS',
        message: `This category is associated with ${productCount} products. Deleting it will also delete all of these products.`,
        count: productCount,
      });
    }
    if (productCount > 0 && force) {
      await this.prisma.product.updateMany({
        where: { categoryId: { in: categoryIds }, deletedAt: null },
        data: { deletedAt: new Date(), status: 'deleted' },
      });
    }
    if (force) {
      await this.prisma.category.updateMany({
        where: { parentId: id, deletedAt: null },
        data: { deletedAt: new Date() },
      });
    }
    return this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

