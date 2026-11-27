import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';

@Controller('admin/audit-logs')
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @RequirePermissions('audit_logs.read')
  async findAll(
    @Req() req: any,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const user = req.user;
    const isSuperAdmin = user.roles?.includes('super_admin');
    const whereClause = isSuperAdmin ? {} : { actorAdminId: user.id };
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: skip ? parseInt(skip, 10) : 0,
        take: take ? parseInt(take, 10) : 50,
        include: {
          actorAdmin: { select: { id: true, email: true } },
        },
      }),
      this.prisma.auditLog.count({ where: whereClause }),
    ]);
    return { data, total };
  }
}

