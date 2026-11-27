import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

  async validateAdmin(email: string, password: string) {
    const user = await this.prisma.adminUser.findUnique({ where: { email } });
    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async adminLogin(email: string, password: string) {
    const user = await this.validateAdmin(email, password);
    await this.prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const roles = await this.prisma.adminUserRole.findMany({
      where: { adminUserId: user.id },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    const permissions = roles.flatMap((r) =>
      r.role.rolePermissions.map((rp) => rp.permission.key),
    );
    const roleNames = roles.map((r) => r.role.name);

    const payload = {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: roleNames,
      permissions: [...new Set(permissions)],
    };

    this.auditService.log({
      actorAdminId: user.id,
      action: 'login',
      entityType: 'admin_user',
      entityId: user.id,
    });

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: roleNames,
      },
    };
  }

  async customerLogin(email: string, password: string) {
    const customer = await this.prisma.customer.findUnique({ where: { email } });
    if (!customer || customer.status !== 'active') {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, customer.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = {
      sub: customer.id,
      email: customer.email,
      type: 'customer',
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: customer.id,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
      },
    };
  }

  async customerRegister(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone?: string,
  ) {
    const existing = await this.prisma.customer.findUnique({ where: { email } });
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await this.prisma.customer.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
      },
    });
    const payload = {
      sub: customer.id,
      email: customer.email,
      type: 'customer',
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: customer.id,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
      },
    };
  }

  async listAdminAccounts() {
    return this.prisma.adminUser.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAdminAccount(
    email: string,
    fullName: string,
    passwordPlain: string,
  ) {
    const existing = await this.prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(passwordPlain, 10);
    const adminRole = await this.prisma.role.findUnique({
      where: { name: 'Admin' },
    });
    if (!adminRole) {
      throw new NotFoundException('Default Admin role not found');
    }
    const user = await this.prisma.adminUser.create({
      data: {
        email,
        fullName,
        passwordHash,
        status: 'active',
        roles: {
          create: {
            role: { connect: { id: adminRole.id } },
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        createdAt: true,
      },
    });
    this.auditService.log({
      action: 'create_admin',
      entityType: 'admin_user',
      entityId: user.id,
    });
    return user;
  }

  async deleteAdminAccount(id: string, requesterEmail: string) {
    const userToDelete = await this.prisma.adminUser.findUnique({
      where: { id },
    });
    if (!userToDelete) {
      throw new NotFoundException('Admin user not found');
    }
    if (userToDelete.email === 'admin@example.com') {
      throw new ForbiddenException('Super Admin account cannot be deleted');
    }
    if (userToDelete.email === requesterEmail) {
      throw new ForbiddenException('You cannot delete your own admin account');
    }
    await this.prisma.adminUser.delete({ where: { id } });
    this.auditService.log({
      action: 'delete_admin',
      entityType: 'admin_user',
      entityId: id,
    });
    return { success: true };
  }

  async updateAdminAccount(
    id: string,
    email?: string,
    fullName?: string,
    password?: string,
  ) {
    const user = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Admin user not found');
    }
    const data: Record<string, any> = {};
    if (email) {
      const existing = await this.prisma.adminUser.findFirst({
        where: { email, NOT: { id } },
      });
      if (existing) {
        throw new UnauthorizedException(
          'Email already registered by another user',
        );
      }
      data.email = email;
    }
    if (fullName) {
      data.fullName = fullName;
    }
    if (password) {
      data.passwordHash = await bcrypt.hash(password, 10);
    }
    const updated = await this.prisma.adminUser.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        createdAt: true,
      },
    });
    this.auditService.log({
      action: 'update_admin',
      entityType: 'admin_user',
      entityId: id,
    });
    return updated;
  }
}

