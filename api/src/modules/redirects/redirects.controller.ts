import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { RedirectsService } from './redirects.service';
import { CreateRedirectDto, UpdateRedirectDto } from './dto';
import { JwtAuthGuard, CurrentAdmin } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller()
export class RedirectsController {
  constructor(private readonly redirectsService: RedirectsService) {}

  @Get('redirects')
  findActive() {
    return this.redirectsService.findActivePublic();
  }

  @Get('admin/redirects')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('redirects.read')
  findAll() {
    return this.redirectsService.findAllAdmin();
  }

  @Get('admin/redirects/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('redirects.read')
  findOne(@Param('id') id: string) {
    return this.redirectsService.findByIdAdmin(id);
  }

  @Post('admin/redirects')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('redirects.create')
  create(@Body() dto: CreateRedirectDto, @CurrentAdmin('id') adminId?: string) {
    return this.redirectsService.create(dto, adminId);
  }

  @Patch('admin/redirects/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('redirects.update')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRedirectDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.redirectsService.update(id, dto, adminId);
  }

  @Delete('admin/redirects/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('redirects.delete')
  remove(@Param('id') id: string, @CurrentAdmin('id') adminId?: string) {
    return this.redirectsService.remove(id, adminId);
  }
}

