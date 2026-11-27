import { Controller, Get, Put, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { SeoService } from './seo.service';
import { UpsertSeoMetadataDto } from './dto';
import { JwtAuthGuard, CurrentAdmin } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller()
export class SeoController {
  constructor(private readonly seoService: SeoService) {}

  @Get('seo/:entityType/:entityId')
  findSeo(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('locale') locale?: string,
  ) {
    return this.seoService.findByEntity(entityType, entityId, locale);
  }

  @Get('admin/seo/:entityType/:entityId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('seo.read')
  findAdminSeo(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('locale') locale?: string,
  ) {
    return this.seoService.findByEntity(entityType, entityId, locale);
  }

  @Put('admin/seo/:entityType/:entityId/:locale')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('seo.update')
  upsertSeo(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Param('locale') locale: string,
    @Body() dto: UpsertSeoMetadataDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.seoService.upsert(entityType, entityId, locale, dto, adminId);
  }

  @Delete('admin/seo/:entityType/:entityId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('seo.delete')
  removeSeo(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.seoService.remove(entityType, entityId, undefined, adminId);
  }

  @Delete('admin/seo/:entityType/:entityId/:locale')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('seo.delete')
  removeSeoLocale(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Param('locale') locale: string,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.seoService.remove(entityType, entityId, locale, adminId);
  }
}

