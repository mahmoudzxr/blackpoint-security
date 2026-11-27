import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreatePageDto, UpdatePageDto } from './dto';
import { JwtAuthGuard, CurrentAdmin } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller()
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get('pages/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.pagesService.findBySlugPublic(slug);
  }

  @Get('admin/pages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('pages.read')
  findAll() {
    return this.pagesService.findAllAdmin();
  }

  @Get('admin/pages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('pages.read')
  findOne(@Param('id') id: string) {
    return this.pagesService.findByIdAdmin(id);
  }

  @Post('admin/pages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('pages.create')
  create(@Body() dto: CreatePageDto, @CurrentAdmin('id') adminId?: string) {
    return this.pagesService.create(dto, adminId);
  }

  @Patch('admin/pages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('pages.update')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePageDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.pagesService.update(id, dto, adminId);
  }

  @Delete('admin/pages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('pages.delete')
  remove(@Param('id') id: string, @CurrentAdmin('id') adminId?: string) {
    return this.pagesService.remove(id, adminId);
  }
}

