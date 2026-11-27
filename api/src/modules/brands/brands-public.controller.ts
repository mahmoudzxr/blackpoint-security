import { Controller, Get, Param, Query } from '@nestjs/common';
import { BrandsService } from './brands.service';

@Controller('brands')
export class BrandsPublicController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  findAll(@Query('nonEmpty') nonEmpty?: string) {
    return this.brandsService.findAll(nonEmpty === 'true');
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.brandsService.findBySlug(slug);
  }
}
