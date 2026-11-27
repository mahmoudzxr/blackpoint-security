import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { CreateRedirectDto, UpdateRedirectDto } from './dto';

@Injectable()
export class RedirectsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAllAdmin() {
    return this.prisma.redirect.findMany({
      orderBy: { sourcePath: 'asc' },
    });
  }

  async findByIdAdmin(id: string) {
    const redirect = await this.prisma.redirect.findUnique({ where: { id } });
    if (!redirect) throw new NotFoundException('Redirect not found');
    return redirect;
  }

  async findActivePublic() {
    return this.prisma.redirect.findMany({
      where: { isEnabled: true },
      select: {
        sourcePath: true,
        targetPath: true,
        statusCode: true,
      },
    });
  }

  async create(dto: CreateRedirectDto, adminId?: string) {
    const existing = await this.prisma.redirect.findUnique({
      where: { sourcePath: dto.sourcePath },
    });
    if (existing) {
      throw new BadRequestException('A redirect for this source path already exists');
    }
    const redirect = await this.prisma.redirect.create({
      data: {
        sourcePath: dto.sourcePath,
        targetPath: dto.targetPath,
        statusCode: dto.statusCode ?? 301,
        isEnabled: dto.isEnabled ?? true,
      },
    });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'create',
      entityType: 'redirect',
      entityId: redirect.id,
      afterData: redirect,
    });
    return redirect;
  }

  async update(id: string, dto: UpdateRedirectDto, adminId?: string) {
    const existing = await this.findByIdAdmin(id);
    if (dto.sourcePath && dto.sourcePath !== existing.sourcePath) {
      const duplicate = await this.prisma.redirect.findUnique({
        where: { sourcePath: dto.sourcePath },
      });
      if (duplicate) {
        throw new BadRequestException('A redirect for this source path already exists');
      }
    }
    const redirect = await this.prisma.redirect.update({
      where: { id },
      data: {
        ...(dto.sourcePath !== undefined && { sourcePath: dto.sourcePath }),
        ...(dto.targetPath !== undefined && { targetPath: dto.targetPath }),
        ...(dto.statusCode !== undefined && { statusCode: dto.statusCode }),
        ...(dto.isEnabled !== undefined && { isEnabled: dto.isEnabled }),
      },
    });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'update',
      entityType: 'redirect',
      entityId: redirect.id,
      beforeData: existing,
      afterData: redirect,
    });
    return redirect;
  }

  async remove(id: string, adminId?: string) {
    const existing = await this.findByIdAdmin(id);
    const result = await this.prisma.redirect.delete({ where: { id } });
    await this.auditService.log({
      actorAdminId: adminId,
      action: 'delete',
      entityType: 'redirect',
      entityId: id,
      beforeData: existing,
    });
    return result;
  }
}

