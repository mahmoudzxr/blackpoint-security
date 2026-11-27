import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BrandsService } from './brands.service';
import { CreateBrandDto, UpdateBrandDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';

@Controller('admin/brands')
@UseGuards(JwtAuthGuard)
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  @RequirePermissions('brands.read')
  findAll() {
    return this.brandsService.findAll();
  }

  @Get(':id')
  @RequirePermissions('brands.read')
  findOne(@Param('id') id: string) {
    return this.brandsService.findById(id);
  }

  @Post()
  @RequirePermissions('brands.create')
  create(@Body() dto: CreateBrandDto) {
    return this.brandsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('brands.update')
  update(@Param('id') id: string, @Body() dto: UpdateBrandDto) {
    return this.brandsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('brands.delete')
  remove(@Param('id') id: string, @Query('force') force?: string) {
    return this.brandsService.remove(id, force === 'true' || force === '1');
  }
}

