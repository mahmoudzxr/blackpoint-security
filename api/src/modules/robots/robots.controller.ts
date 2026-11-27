import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { RobotsService } from './robots.service';
import { CreateRobotsRuleDto, UpdateRobotsRuleDto } from './dto';
import { JwtAuthGuard, CurrentAdmin } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller()
export class RobotsController {
  constructor(private readonly robotsService: RobotsService) {}

  @Get('robots-txt')
  async getRobotsTxt() {
    const content = await this.robotsService.getRobotsTxtContent();
    return { content };
  }

  @Get('sitemap')
  getSitemap() {
    return this.robotsService.getSitemapData();
  }

  @Get('admin/robots')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('robots.read')
  findAll() {
    return this.robotsService.findAllRulesAdmin();
  }

  @Get('admin/robots/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('robots.read')
  findOne(@Param('id') id: string) {
    return this.robotsService.findRuleById(id);
  }

  @Post('admin/robots')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('robots.update')
  create(@Body() dto: CreateRobotsRuleDto, @CurrentAdmin('id') adminId?: string) {
    return this.robotsService.createRule(dto, adminId);
  }

  @Patch('admin/robots/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('robots.update')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRobotsRuleDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.robotsService.updateRule(id, dto, adminId);
  }

  @Delete('admin/robots/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('robots.update')
  remove(@Param('id') id: string, @CurrentAdmin('id') adminId?: string) {
    return this.robotsService.removeRule(id, adminId);
  }
}

