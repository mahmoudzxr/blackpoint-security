import { Controller, Get, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesPublicController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(@Query('nonEmpty') nonEmpty?: string) {
    return this.categoriesService.findAll(nonEmpty === 'true');
  }

  @Get('tree')
  findTree(@Query('nonEmpty') nonEmpty?: string) {
    return this.categoriesService.findTree(nonEmpty === 'true');
  }
}

