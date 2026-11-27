import { Controller, Get, Post, Patch, Delete, Query, Param, Body, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard, CurrentUser } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { CreateProductDto, UpdateProductDto } from './dto';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('products')
  async getPublicProducts(
    @Query('category') category?: string,
    @Query('brand') brand?: string,
    @Query('search') search?: string,
    @Query('locale') locale?: string,
    @Query('sort') sort?: string,
  ) {
    return this.productsService.findPublished({
      categorySlug: category,
      brandSlug: brand,
      search,
      locale,
      sort,
    });
  }

  @Get('products/best-sellers')
  async getBestSellers() {
    return this.productsService.findBestSellers();
  }

  @Get('products/:slug')
  async getProductBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Get('admin/products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('products.read')
  async getAllProductsAdmin() {
    return this.productsService.findAllAdmin();
  }

  @Get('admin/products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('products.read')
  async getProductByIdAdmin(@Param('id') id: string) {
    return this.productsService.findByIdAdmin(id);
  }

  @Post('admin/products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('products.create')
  async createProduct(@CurrentUser('id') adminId: string, @Body() data: CreateProductDto) {
    return this.productsService.create(data, adminId);
  }

  @Patch('admin/products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('products.update')
  async updateProduct(@Param('id') id: string, @Body() data: UpdateProductDto) {
    return this.productsService.update(id, data);
  }

  @Delete('admin/products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('products.delete')
  async deleteProduct(@Param('id') id: string) {
    return this.productsService.softDelete(id);
  }
}
