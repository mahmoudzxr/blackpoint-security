import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { CreateRobotsRuleDto, UpdateRobotsRuleDto } from './dto';

@Injectable()
export class RobotsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAllRulesAdmin() {
    return this.prisma.robotsRule.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findRuleById(id: string) {
    const rule = await this.prisma.robotsRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Robots rule not found');
    return rule;
  }

  async createRule(dto: CreateRobotsRuleDto, adminId?: string) {
    const rule = await this.prisma.robotsRule.create({
      data: {
        userAgent: dto.userAgent,
        ruleType: dto.ruleType,
        path: dto.path,
        sortOrder: dto.sortOrder ?? 0,
        isEnabled: dto.isEnabled ?? true,
      },
    });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'create',
      entityType: 'robots_rule',
      entityId: rule.id,
      afterData: rule,
    });
    return rule;
  }

  async updateRule(id: string, dto: UpdateRobotsRuleDto, adminId?: string) {
    const existing = await this.findRuleById(id);
    const rule = await this.prisma.robotsRule.update({
      where: { id },
      data: {
        ...(dto.userAgent !== undefined && { userAgent: dto.userAgent }),
        ...(dto.ruleType !== undefined && { ruleType: dto.ruleType }),
        ...(dto.path !== undefined && { path: dto.path }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        ...(dto.isEnabled !== undefined && { isEnabled: dto.isEnabled }),
      },
    });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'update',
      entityType: 'robots_rule',
      entityId: rule.id,
      beforeData: existing,
      afterData: rule,
    });
    return rule;
  }

  async removeRule(id: string, adminId?: string) {
    const existing = await this.findRuleById(id);
    const result = await this.prisma.robotsRule.delete({ where: { id } });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'delete',
      entityType: 'robots_rule',
      entityId: id,
      beforeData: existing,
    });
    return result;
  }

  async getRobotsTxtContent() {
    const rules = await this.prisma.robotsRule.findMany({
      where: { isEnabled: true },
      orderBy: { sortOrder: 'asc' },
    });
    const lines: string[] = [];
    if (!rules.some((r) => r.userAgent === '*' && r.path === '/admin')) {
      lines.push('User-agent: *');
      lines.push('Disallow: /admin');
      lines.push('Disallow: /api');
    }
    let currentUserAgent = '';
    rules.forEach((rule) => {
      if (rule.userAgent !== currentUserAgent) {
        currentUserAgent = rule.userAgent;
        lines.push(`User-agent: ${currentUserAgent}`);
      }
      const prefix = rule.ruleType.toLowerCase() === 'allow' ? 'Allow' : 'Disallow';
      lines.push(`${prefix}: ${rule.path}`);
    });
    const storefrontUrlSetting = await this.prisma.setting.findUnique({
      where: { namespace_key: { namespace: 'general', key: 'storefront_url' } },
    });
    const host = storefrontUrlSetting?.value || 'http://localhost:3001';
    lines.push(`Sitemap: ${host}/sitemap.xml`);
    return lines.join('\n');
  }

  async getSitemapData() {
    const categories = await this.prisma.category.findMany({
      where: { status: 'published', deletedAt: null },
      select: { slug: true, updatedAt: true },
    });
    const brands = await this.prisma.brand.findMany({
      where: { status: 'published', deletedAt: null },
      select: { slug: true, updatedAt: true },
    });
    const products = await this.prisma.product.findMany({
      where: { status: 'published', deletedAt: null },
      select: { slug: true, updatedAt: true },
    });
    const pages = await this.prisma.page.findMany({
      where: { status: 'published' },
      select: { slug: true, updatedAt: true },
    });
    const posts = await this.prisma.blogPost.findMany({
      where: { status: 'published' },
      select: { slug: true, updatedAt: true },
    });
    const nowIso = new Date().toISOString();
    const urls: Array<{
      url: string;
      lastModified: string;
      priority?: string;
      changefreq?: string;
    }> = [];

    const staticRoutes = [
      { path: '', priority: '1.0', changefreq: 'daily' },
      { path: '/products', priority: '0.9', changefreq: 'daily' },
      { path: '/brands', priority: '0.8', changefreq: 'weekly' },
      { path: '/projects', priority: '0.8', changefreq: 'weekly' },
      { path: '/blog', priority: '0.9', changefreq: 'daily' },
      { path: '/about', priority: '0.8', changefreq: 'monthly' },
      { path: '/quote', priority: '0.8', changefreq: 'monthly' },
      { path: '/solutions', priority: '0.7', changefreq: 'monthly' },
    ];

    staticRoutes.forEach((sr) => {
      urls.push({
        url: `/en${sr.path}`,
        lastModified: nowIso,
        priority: sr.priority,
        changefreq: sr.changefreq,
      });
      urls.push({
        url: `/ar${sr.path}`,
        lastModified: nowIso,
        priority: sr.priority,
        changefreq: sr.changefreq,
      });
    });

    categories.forEach((c) => {
      const lm = c.updatedAt ? new Date(c.updatedAt).toISOString() : nowIso;
      urls.push({
        url: `/en/products?category=${c.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
      urls.push({
        url: `/ar/products?category=${c.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
    });

    brands.forEach((b) => {
      const lm = b.updatedAt ? new Date(b.updatedAt).toISOString() : nowIso;
      urls.push({
        url: `/en/brands/${b.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
      urls.push({
        url: `/ar/brands/${b.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
    });

    products.forEach((p) => {
      const lm = p.updatedAt ? new Date(p.updatedAt).toISOString() : nowIso;
      urls.push({
        url: `/en/products/${p.slug}`,
        lastModified: lm,
        priority: '0.9',
        changefreq: 'daily',
      });
      urls.push({
        url: `/ar/products/${p.slug}`,
        lastModified: lm,
        priority: '0.9',
        changefreq: 'daily',
      });
    });

    pages.forEach((pg) => {
      if (pg.slug !== 'home') {
        const lm = pg.updatedAt ? new Date(pg.updatedAt).toISOString() : nowIso;
        urls.push({
          url: `/en/pages/${pg.slug}`,
          lastModified: lm,
          priority: '0.6',
          changefreq: 'monthly',
        });
        urls.push({
          url: `/ar/pages/${pg.slug}`,
          lastModified: lm,
          priority: '0.6',
          changefreq: 'monthly',
        });
      }
    });

    posts.forEach((pt) => {
      const lm = pt.updatedAt ? new Date(pt.updatedAt).toISOString() : nowIso;
      urls.push({
        url: `/en/blog/${pt.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
      urls.push({
        url: `/ar/blog/${pt.slug}`,
        lastModified: lm,
        priority: '0.8',
        changefreq: 'weekly',
      });
    });
    return urls;
  }
}

