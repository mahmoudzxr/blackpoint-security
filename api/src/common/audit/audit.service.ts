import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(params: {
    actorAdminId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    beforeData?: Record<string, unknown> | any;
    afterData?: Record<string, unknown> | any;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.prisma.auditLog.create({ data: params as any });
  }
}

