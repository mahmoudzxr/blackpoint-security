import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { UpsertSeoMetadataDto } from './dto';
import {
  normalizeKeywordList,
  serializeKeywords,
} from '../../common/utils/keyword-normalizer';

@Injectable()
export class SeoService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  private enrichSeoRecord(record: any) {
    if (!record) return null;
    const focusKeywords = normalizeKeywordList(
      record.focusKeyword ||
        (record.schemaJson && typeof record.schemaJson === 'object'
          ? (record.schemaJson as any).focusKeywords
          : undefined),
    );
    return {
      ...record,
      focusKeyword: serializeKeywords(focusKeywords),
      focusKeywords,
    };
  }

  async findByEntity(entityType: string, entityId: string, locale?: string) {
    if (locale) {
      const item = await this.prisma.seoMetadata.findUnique({
        where: {
          entityType_entityId_locale: {
            entityType,
            entityId,
            locale,
          },
        },
      });
      return this.enrichSeoRecord(item);
    }
    const list = await this.prisma.seoMetadata.findMany({
      where: { entityType, entityId },
    });
    return list.map((item) => this.enrichSeoRecord(item));
  }

  async upsert(
    entityType: string,
    entityId: string,
    locale: string,
    dto: UpsertSeoMetadataDto,
    adminId?: string,
  ) {
    const existing = await this.findByEntity(entityType, entityId, locale);

    const normalizedKeywords = normalizeKeywordList(
      dto.focusKeywords && dto.focusKeywords.length > 0
        ? dto.focusKeywords
        : dto.focusKeyword,
    );
    const serializedFocusKeyword = serializeKeywords(normalizedKeywords);

    const seo = await this.prisma.seoMetadata.upsert({
      where: {
        entityType_entityId_locale: {
          entityType,
          entityId,
          locale,
        },
      },
      update: {
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        canonicalUrl: dto.canonicalUrl,
        ogTitle: dto.ogTitle,
        ogDescription: dto.ogDescription,
        ogImageId: dto.ogImageId || null,
        robots: dto.robots,
        schemaJson: dto.schemaJson ?? undefined,
        focusKeyword: serializedFocusKeyword,
      },
      create: {
        entityType,
        entityId,
        locale,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        canonicalUrl: dto.canonicalUrl,
        ogTitle: dto.ogTitle,
        ogDescription: dto.ogDescription,
        ogImageId: dto.ogImageId || null,
        robots: dto.robots,
        schemaJson: dto.schemaJson ?? {},
        focusKeyword: serializedFocusKeyword,
      },
    });
    await this.auditService.log({
      actorAdminId: adminId,
      action: existing ? 'update_seo' : 'create_seo',
      entityType: 'seo_metadata',
      entityId: seo.id,
      beforeData: existing ? existing : undefined,
      afterData: seo,
    });
    return this.enrichSeoRecord(seo);
  }

  async remove(
    entityType: string,
    entityId: string,
    locale?: string,
    adminId?: string,
  ) {
    if (locale) {
      const existing: any = await this.findByEntity(
        entityType,
        entityId,
        locale,
      );
      if (!existing) return null;
      const result = await this.prisma.seoMetadata.delete({
        where: {
          entityType_entityId_locale: {
            entityType,
            entityId,
            locale,
          },
        },
      });
      await this.auditService.log({
        actorAdminId: adminId,
        action: 'delete_seo',
        entityType: 'seo_metadata',
        entityId: existing.id,
        beforeData: existing,
      });
      return result;
    }
    const list = (await this.findByEntity(entityType, entityId)) as any[];
    for (const item of list) {
      await this.prisma.seoMetadata.delete({ where: { id: item.id } });
      await this.auditService.log({
        actorAdminId: adminId,
        action: 'delete_seo',
        entityType: 'seo_metadata',
        entityId: item.id,
        beforeData: item,
      });
    }
    return { count: list.length };
  }
}
