import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizeHtml } from '../../common/utils/sanitizer';
import {
  CreateBlogCategoryDto,
  UpdateBlogCategoryDto,
  CreateBlogTagDto,
  CreateBlogPostDto,
  UpdateBlogPostDto,
} from './dto';

@Injectable()
export class BlogService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) { }

  private resolvePublicUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const apiHost = process.env.API_HOST || '';
    return `${apiHost}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private calculateReadingTime(translations: any[]): number {
    if (!Array.isArray(translations) || translations.length === 0) return 3;
    let totalWords = 0;
    const primary = translations[0];
    const blocks = Array.isArray(primary?.bodyBlocks) ? primary.bodyBlocks : [];
    for (const block of blocks) {
      const data = block?.data || {};
      const text = `${data.text || ''} ${data.html || ''} ${data.caption || ''}`
        .replace(/<[^>]+>/g, ' ')
        .trim();
      if (text) {
        totalWords += text.split(/\s+/).filter(Boolean).length;
      }
    }
    return Math.max(1, Math.ceil(totalWords / 180));
  }

  private async enrichPosts(posts: any[]) {
    if (!posts || posts.length === 0) return [];
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const assetIds = Array.from(
      new Set(
        posts
          .map((p) => p.featuredImageId)
          .filter((id): id is string => typeof id === 'string' && uuidRegex.test(id)),
      ),
    );
    const mediaMap = new Map<string, string>();
    if (assetIds.length > 0) {
      const assets = await this.prisma.mediaAsset.findMany({
        where: { id: { in: assetIds } },
        select: { id: true, publicUrl: true },
      });
      assets.forEach((a) => {
        if (a.publicUrl) mediaMap.set(a.id, a.publicUrl);
      });
    }

    return posts.map((post) => {
      let rawFeaturedPath: string | null = null;
      if (post.featuredImageId) {
        rawFeaturedPath = uuidRegex.test(post.featuredImageId)
          ? mediaMap.get(post.featuredImageId) ?? post.featuredImageId
          : post.featuredImageId;
      }
      const featuredImageUrl = this.resolvePublicUrl(rawFeaturedPath);
      const readingTimeMinutes = this.calculateReadingTime(post.translations);

      return {
        ...post,
        featuredImageUrl,
        readingTimeMinutes,
      };
    });
  }

  async findAllCategories() {
    return this.prisma.blogCategory.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findCategoryById(id: string) {
    const category = await this.prisma.blogCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Blog category not found');
    return category;
  }

  async createCategory(dto: CreateBlogCategoryDto) {
    return this.prisma.blogCategory.create({
      data: {
        slug: dto.slug,
        name: dto.name,
      },
    });
  }

  async updateCategory(id: string, dto: UpdateBlogCategoryDto) {
    await this.findCategoryById(id);
    return this.prisma.blogCategory.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.name !== undefined && { name: dto.name }),
      },
    });
  }

  async removeCategory(id: string) {
    await this.findCategoryById(id);
    return this.prisma.blogCategory.delete({ where: { id } });
  }

  async findAllTags() {
    return this.prisma.blogTag.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async createTag(dto: CreateBlogTagDto) {
    return this.prisma.blogTag.create({
      data: {
        slug: dto.slug,
        name: dto.name,
      },
    });
  }

  async removeTag(id: string) {
    const tag = await this.prisma.blogTag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('Blog tag not found');
    return this.prisma.blogTag.delete({ where: { id } });
  }

  async findAllPostsAdmin() {
    const list = await this.prisma.blogPost.findMany({
      include: {
        translations: true,
        category: true,
        tags: { include: { blogTag: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return this.enrichPosts(list);
  }

  async findPostByIdAdmin(id: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
      include: {
        translations: true,
        category: true,
        tags: { include: { blogTag: true } },
      },
    });
    if (!post) throw new NotFoundException('Blog post not found');
    const [enriched] = await this.enrichPosts([post]);
    return enriched;
  }

  async findPublishedPostsPublic(filters?: {
    categorySlug?: string;
    tagSlug?: string;
    search?: string;
  }) {
    const where: Record<string, any> = {
      status: 'published',
    };
    if (filters?.categorySlug) {
      where.category = { slug: filters.categorySlug };
    }
    if (filters?.tagSlug) {
      where.tags = {
        some: {
          blogTag: { slug: filters.tagSlug },
        },
      };
    }
    if (filters?.search) {
      const q = filters.search;
      where.OR = [
        { translations: { some: { title: { contains: q } } } },
        { translations: { some: { excerpt: { contains: q } } } },
      ];
    }
    const list = await this.prisma.blogPost.findMany({
      where,
      include: {
        translations: true,
        category: true,
        tags: { include: { blogTag: true } },
      },
      orderBy: { publishedAt: 'desc' },
    });
    return this.enrichPosts(list);
  }

  async findPublishedPostBySlugPublic(slug: string) {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, status: 'published' },
      include: {
        translations: true,
        category: true,
        tags: { include: { blogTag: true } },
      },
    });
    if (!post) throw new NotFoundException('Blog post not found');
    const [enriched] = await this.enrichPosts([post]);
    return enriched;
  }

  async createPost(dto: CreateBlogPostDto, adminId?: string) {
    const post = await this.prisma.$transaction(async (tx) => {
      return tx.blogPost.create({
        data: {
          slug: dto.slug,
          status: (dto.status as any) ?? 'draft',
          publishedAt: dto.status === 'published' ? new Date() : null,
          authorId: adminId,
          categoryId: dto.categoryId,
          featuredImageId: dto.featuredImageId,
          translations: dto.translations
            ? {
              create: dto.translations.map((t) => {
                let bodyBlocks = t.bodyBlocks ?? [];
                if (Array.isArray(bodyBlocks)) {
                  bodyBlocks = bodyBlocks.map((b: any) => {
                    if (
                      b &&
                      b.blockType === 'rich_text' &&
                      b.data &&
                      typeof b.data.html === 'string'
                    ) {
                      return {
                        ...b,
                        data: {
                          ...b.data,
                          html: sanitizeHtml(b.data.html),
                        },
                      };
                    }
                    return b;
                  });
                }
                return {
                  locale: t.locale,
                  title: t.title,
                  excerpt: t.excerpt,
                  bodyBlocks,
                };
              }),
            }
            : undefined,
          tags: dto.tagIds
            ? {
              create: dto.tagIds.map((tagId) => ({
                blogTagId: tagId,
              })),
            }
            : undefined,
        },
        include: {
          translations: true,
          tags: true,
        },
      });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'create',
      entityType: 'blog_post',
      entityId: post.id,
      afterData: dto,
    });

    const [enriched] = await this.enrichPosts([post]);
    return enriched;
  }

  async updatePost(id: string, dto: UpdateBlogPostDto, adminId?: string) {
    const existing = await this.findPostByIdAdmin(id);
    const post = await this.prisma.$transaction(async (tx) => {
      if (dto.translations) {
        await tx.blogPostTranslation.deleteMany({ where: { blogPostId: id } });
      }
      if (dto.tagIds) {
        await tx.blogPostTag.deleteMany({ where: { blogPostId: id } });
      }
      return tx.blogPost.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined && { slug: dto.slug }),
          ...(dto.status !== undefined && {
            status: dto.status as any,
            publishedAt:
              dto.status === 'published'
                ? (existing.publishedAt ?? new Date())
                : null,
          }),
          ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
          ...(dto.featuredImageId !== undefined && {
            featuredImageId: dto.featuredImageId,
          }),
          ...(dto.translations && {
            translations: {
              create: dto.translations.map((t) => {
                let bodyBlocks = t.bodyBlocks ?? [];
                if (Array.isArray(bodyBlocks)) {
                  bodyBlocks = bodyBlocks.map((b: any) => {
                    if (
                      b &&
                      b.blockType === 'rich_text' &&
                      b.data &&
                      typeof b.data.html === 'string'
                    ) {
                      return {
                        ...b,
                        data: {
                          ...b.data,
                          html: sanitizeHtml(b.data.html),
                        },
                      };
                    }
                    return b;
                  });
                }
                return {
                  locale: t.locale,
                  title: t.title,
                  excerpt: t.excerpt,
                  bodyBlocks,
                };
              }),
            },
          }),
          ...(dto.tagIds && {
            tags: {
              create: dto.tagIds.map((tagId) => ({
                blogTagId: tagId,
              })),
            },
          }),
        },
        include: {
          translations: true,
          tags: { include: { blogTag: true } },
        },
      });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'update',
      entityType: 'blog_post',
      entityId: post.id,
      beforeData: existing,
      afterData: dto,
    });

    const [enriched] = await this.enrichPosts([post]);
    return enriched;
  }

  async removePost(id: string, adminId?: string) {
    const existing = await this.findPostByIdAdmin(id);
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.blogPostTranslation.deleteMany({ where: { blogPostId: id } });
      await tx.blogPostTag.deleteMany({ where: { blogPostId: id } });
      return tx.blogPost.delete({ where: { id } });
    });

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'delete',
      entityType: 'blog_post',
      entityId: id,
      beforeData: existing,
    });

    return result;
  }
}
