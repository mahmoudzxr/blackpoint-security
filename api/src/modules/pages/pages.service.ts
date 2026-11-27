import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizeHtml } from '../../common/utils/sanitizer';
import { CreatePageDto, UpdatePageDto } from './dto';

@Injectable()
export class PagesService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  private mapPage(page: any) {
    if (!page) return null;
    return page;
  }

  async findAllAdmin() {
    return this.prisma.page.findMany({
      include: {
        translations: true,
        blocks: { orderBy: { sortOrder: 'asc' } },
        createdByAdmin: { select: { id: true, fullName: true, email: true } },
        updatedByAdmin: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAdmin(id: string) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: {
        translations: true,
        blocks: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async findBySlugPublic(slug: string) {
    const page = await this.prisma.page.findFirst({
      where: { slug, status: 'published' },
      include: {
        translations: true,
        blocks: {
          where: { isEnabled: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async create(dto: CreatePageDto, adminId?: string) {
    const page = await this.prisma.$transaction(async (tx) => {
      return tx.page.create({
        data: {
          slug: dto.slug,
          type: dto.type ?? 'custom',
          status: (dto.status as any) ?? 'draft',
          publishedAt: dto.status === 'published' ? new Date() : null,
          createdBy: adminId,
          updatedBy: adminId,
          translations: dto.translations
            ? {
                create: dto.translations.map((t) => ({
                  locale: t.locale,
                  title: t.title,
                  excerpt: t.excerpt,
                })),
              }
            : undefined,
          blocks: dto.blocks
            ? {
                create: dto.blocks.map((b) => {
                  const data = b.data ?? {};
                  if (b.blockType === 'rich_text' && typeof data.html === 'string') {
                    data.html = sanitizeHtml(data.html);
                  }
                  return {
                    locale: b.locale,
                    blockType: b.blockType,
                    data: data,
                    sortOrder: b.sortOrder ?? 0,
                    isEnabled: b.isEnabled ?? true,
                  };
                }),
              }
            : undefined,
        },
        include: {
          translations: true,
          blocks: true,
        },
      });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'create',
      entityType: 'page',
      entityId: page.id,
      afterData: dto,
    });

    return page;
  }

  async update(id: string, dto: UpdatePageDto, adminId?: string) {
    const existing = await this.findByIdAdmin(id);
    const page = await this.prisma.$transaction(async (tx) => {
      if (dto.translations) {
        await tx.pageTranslation.deleteMany({ where: { pageId: id } });
      }
      if (dto.blocks) {
        await tx.pageBlock.deleteMany({ where: { pageId: id } });
      }
      return tx.page.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug }),
          ...(dto.type !== undefined && { type: dto.type }),
          ...(dto.status !== undefined && {
            status: dto.status as any,
            publishedAt: dto.status === 'published' ? (existing.publishedAt ?? new Date()) : null,
          }),
          updatedBy: adminId,
          ...(dto.translations && {
            translations: {
              create: dto.translations.map((t) => ({
                locale: t.locale,
                title: t.title,
                excerpt: t.excerpt,
              })),
            },
          }),
          ...(dto.blocks && {
            blocks: {
              create: dto.blocks.map((b) => {
                const data = b.data ?? {};
                if (b.blockType === 'rich_text' && typeof data.html === 'string') {
                  data.html = sanitizeHtml(data.html);
                }
                return {
                  locale: b.locale,
                  blockType: b.blockType,
                  data: data,
                  sortOrder: b.sortOrder ?? 0,
                  isEnabled: b.isEnabled ?? true,
                };
              }),
            },
          }),
        },
        include: {
          translations: true,
          blocks: { orderBy: { sortOrder: 'asc' } },
        },
      });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'update',
      entityType: 'page',
      entityId: page.id,
      beforeData: existing,
      afterData: dto,
    });

    return page;
  }

  async remove(id: string, adminId?: string) {
    const existing = await this.findByIdAdmin(id);
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.pageTranslation.deleteMany({ where: { pageId: id } });
      await tx.pageBlock.deleteMany({ where: { pageId: id } });
      return tx.page.delete({ where: { id } });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'delete',
      entityType: 'page',
      entityId: id,
      beforeData: existing,
    });

    return result;
  }
}

