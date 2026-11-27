import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import {
  CreateBlogCategoryDto,
  UpdateBlogCategoryDto,
  CreateBlogTagDto,
  CreateBlogPostDto,
  UpdateBlogPostDto,
} from './dto';
import { JwtAuthGuard, CurrentAdmin } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller()
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get('blog/posts')
  findPosts(
    @Query('category') categorySlug?: string,
    @Query('tag') tagSlug?: string,
    @Query('search') search?: string,
  ) {
    return this.blogService.findPublishedPostsPublic({
      categorySlug,
      tagSlug,
      search,
    });
  }

  @Get('blog/posts/:slug')
  findPostBySlug(@Param('slug') slug: string) {
    return this.blogService.findPublishedPostBySlugPublic(slug);
  }

  @Get('blog/categories')
  findCategories() {
    return this.blogService.findAllCategories();
  }

  @Get('blog/tags')
  findTags() {
    return this.blogService.findAllTags();
  }

  @Get('admin/blog/categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.read')
  findAllCategories() {
    return this.blogService.findAllCategories();
  }

  @Get('admin/blog/categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.read')
  findCategory(@Param('id') id: string) {
    return this.blogService.findCategoryById(id);
  }

  @Post('admin/blog/categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.create')
  createCategory(@Body() dto: CreateBlogCategoryDto) {
    return this.blogService.createCategory(dto);
  }

  @Patch('admin/blog/categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.update')
  updateCategory(@Param('id') id: string, @Body() dto: UpdateBlogCategoryDto) {
    return this.blogService.updateCategory(id, dto);
  }

  @Delete('admin/blog/categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.delete')
  removeCategory(@Param('id') id: string) {
    return this.blogService.removeCategory(id);
  }

  @Get('admin/blog/tags')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.read')
  findAllTags() {
    return this.blogService.findAllTags();
  }

  @Post('admin/blog/tags')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.create')
  createTag(@Body() dto: CreateBlogTagDto) {
    return this.blogService.createTag(dto);
  }

  @Delete('admin/blog/tags/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.delete')
  removeTag(@Param('id') id: string) {
    return this.blogService.removeTag(id);
  }

  @Get('admin/blog/posts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.read')
  findAllPosts() {
    return this.blogService.findAllPostsAdmin();
  }

  @Get('admin/blog/posts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.read')
  findPost(@Param('id') id: string) {
    return this.blogService.findPostByIdAdmin(id);
  }

  @Post('admin/blog/posts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.create')
  createPost(
    @Body() dto: CreateBlogPostDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.blogService.createPost(dto, adminId);
  }

  @Patch('admin/blog/posts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.update')
  updatePost(
    @Param('id') id: string,
    @Body() dto: UpdateBlogPostDto,
    @CurrentAdmin('id') adminId?: string,
  ) {
    return this.blogService.updatePost(id, dto, adminId);
  }

  @Delete('admin/blog/posts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('blog.delete')
  removePost(@Param('id') id: string, @CurrentAdmin('id') adminId?: string) {
    return this.blogService.removePost(id, adminId);
  }
}

