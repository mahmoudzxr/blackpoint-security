import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { randomUUID } from 'crypto';

export interface ProjectPortfolioItem {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  clientOrLocationEn?: string;
  clientOrLocationAr?: string;
  locationEn?: string;
  locationAr?: string;
  categoryEn?: string;
  categoryAr?: string;
  descriptionEn: string;
  descriptionAr: string;
  summaryEn?: string;
  summaryAr?: string;
  imageUrl?: string | null;
  coverImageUrl?: string | null;
  galleryUrls?: string[];
  completedDate?: string;
  completionDate?: string;
  isFeatured?: boolean;
  status: 'published' | 'draft';
  sortOrder: number;
  createdAt: string;
}

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.setting.findMany({ orderBy: { key: 'asc' } });
  }

  async getPublic() {
    const all = await this.prisma.setting.findMany({
      where: { isPublic: true },
    });
    const result: Record<string, string> = {};
    for (const s of all) {
      result[s.key] = s.value;
    }
    return result;
  }

  async getPublicParsed() {
    const raw = await this.getPublic();
    const result: Record<string, any> = { ...raw };
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string' && (v.startsWith('{') || v.startsWith('['))) {
        try {
          result[k] = JSON.parse(v);
        } catch {
          result[k] = v;
        }
      }
    }
    return result;
  }

  async setBulkPublic(body: Record<string, any>) {
    const updated: Record<string, any> = {};
    for (const [key, val] of Object.entries(body || {})) {
      const serialized =
        typeof val === 'string' ? val : JSON.stringify(val);
      await this.set(key, serialized, true, 'general');
      updated[key] = val;
    }
    return updated;
  }

  async getByKey(key: string, namespace = 'general') {
    return this.prisma.setting.findUnique({
      where: { namespace_key: { namespace, key } },
    });
  }

  async set(key: string, value: string, isPublic = false, namespace = 'general') {
    return this.prisma.setting.upsert({
      where: { namespace_key: { namespace, key } },
      update: { value, isPublic },
      create: { namespace, key, value, isPublic },
    });
  }

  async remove(key: string, namespace = 'general') {
    return this.prisma.setting.delete({
      where: { namespace_key: { namespace, key } },
    });
  }

  // --- Projects Portfolio Management (backed by settings table for zero-downtime compatibility) ---
  private resolvePublicUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const apiHost = process.env.API_HOST || '';
    return `${apiHost}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private normalizeProjectItem(p: any): ProjectPortfolioItem & Record<string, any> {
    const rawImage = p.coverImageUrl || p.imageUrl || null;
    const resolvedImage = this.resolvePublicUrl(rawImage);
    const summaryEn = p.summaryEn || p.descriptionEn || '';
    const summaryAr = p.summaryAr || p.descriptionAr || '';
    const locationEn = p.locationEn || p.clientOrLocationEn || '';
    const locationAr = p.locationAr || p.clientOrLocationAr || '';
    const completionDate = p.completionDate || p.completedDate || '';
    return {
      ...p,
      titleEn: p.titleEn || '',
      titleAr: p.titleAr || p.titleEn || '',
      categoryEn: p.categoryEn || p.category || '',
      categoryAr: p.categoryAr || p.categoryEn || p.category || '',
      category: p.categoryEn || p.category || '',
      locationEn,
      locationAr,
      clientOrLocationEn: locationEn,
      clientOrLocationAr: locationAr,
      location: locationEn,
      summaryEn,
      summaryAr,
      descriptionEn: summaryEn,
      descriptionAr: summaryAr,
      imageUrl: rawImage,
      coverImageUrl: rawImage,
      resolvedImageUrl: resolvedImage,
      completionDate,
      completedDate: completionDate,
      year: completionDate,
      isFeatured: p.isFeatured !== false,
      status: p.status === 'draft' ? 'draft' : 'published',
    };
  }

  private async readProjectsRaw(): Promise<ProjectPortfolioItem[]> {
    const row = await this.prisma.setting.findFirst({
      where: { key: 'projects_portfolio' },
    });
    if (!row || !row.value) return [];
    try {
      const parsed = JSON.parse(row.value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private async writeProjectsRaw(items: ProjectPortfolioItem[]) {
    await this.set(
      'projects_portfolio',
      JSON.stringify(items),
      true,
      'general',
    );
  }

  async getProjects(onlyPublished = false) {
    const list = await this.readProjectsRaw();
    const filtered = onlyPublished
      ? list.filter((p) => p.status !== 'draft')
      : list;
    return filtered
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((p) => this.normalizeProjectItem(p));
  }

  async createProject(payload: Record<string, any>) {
    const list = await this.readProjectsRaw();
    const id = randomUUID();
    const slug =
      payload.slug ||
      (payload.titleEn || 'project')
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-') ||
      id.slice(0, 8);
    const normalized = this.normalizeProjectItem({
      ...payload,
      id,
      slug,
      sortOrder:
        typeof payload.sortOrder === 'number' ? payload.sortOrder : list.length,
      createdAt: new Date().toISOString(),
    });
    list.push(normalized);
    await this.writeProjectsRaw(list);
    return normalized;
  }

  async updateProject(id: string, payload: Record<string, any>) {
    const list = await this.readProjectsRaw();
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new NotFoundException('Project not found');
    const updated = this.normalizeProjectItem({
      ...list[idx],
      ...payload,
      id,
    });
    list[idx] = updated;
    await this.writeProjectsRaw(list);
    return updated;
  }

  async deleteProject(id: string) {
    const list = await this.readProjectsRaw();
    const filtered = list.filter((p) => p.id !== id);
    await this.writeProjectsRaw(filtered);
    return { deleted: true };
  }
}
