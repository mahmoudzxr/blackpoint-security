import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { UpsertSettingDto } from './dto';

@Controller()
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('public/settings')
  getPublic() {
    return this.settingsService.getPublic();
  }

  @Get('settings')
  getPublicAlias() {
    return this.settingsService.getPublicParsed();
  }

  @Get('admin/settings')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.read')
  findAll() {
    return this.settingsService.findAll();
  }

  @Put('admin/settings/:key')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  set(@Param('key') key: string, @Body() dto: UpsertSettingDto) {
    return this.settingsService.set(
      key,
      dto.value,
      dto.isPublic,
      dto.namespace,
    );
  }

  @Patch('admin/settings')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  async patchBulk(@Body() body: Record<string, any>) {
    return this.settingsService.setBulkPublic(body);
  }

  @Delete('admin/settings/:key')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.delete')
  remove(@Param('key') key: string) {
    return this.settingsService.remove(key);
  }

  // --- Public & Admin Projects Endpoints ---
  @Get('projects')
  getPublicProjects() {
    return this.settingsService.getProjects(true);
  }

  @Get('admin/projects')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.read')
  getAdminProjects() {
    return this.settingsService.getProjects(false);
  }

  @Post('admin/projects')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  createProject(@Body() body: any) {
    return this.settingsService.createProject(body);
  }

  @Patch('admin/projects/:id')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  updateProject(@Param('id') id: string, @Body() body: any) {
    return this.settingsService.updateProject(id, body);
  }

  @Delete('admin/projects/:id')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  deleteProject(@Param('id') id: string) {
    return this.settingsService.deleteProject(id);
  }
}
