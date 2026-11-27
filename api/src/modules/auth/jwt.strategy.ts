import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey:
        process.env.JWT_SECRET ||
        'black-point-security-jwt-secret-change-in-production',
    });
  }

  async validate(payload: {
    sub: string;
    email: string;
    type?: string;
    roles?: string[];
    permissions?: string[];
  }) {
    if (payload.type === 'customer') {
      const customer = await this.prisma.customer.findUnique({
        where: { id: payload.sub },
      });
      if (!customer || customer.status !== 'active') {
        throw new UnauthorizedException('Invalid token');
      }
      return {
        id: customer.id,
        email: customer.email,
        type: 'customer',
        firstName: customer.firstName,
        lastName: customer.lastName,
      };
    }

    const user = await this.prisma.adminUser.findUnique({
      where: { id: payload.sub },
    });
    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('Invalid token');
    }
    return {
      id: user.id,
      email: user.email,
      type: 'admin',
      roles: payload.roles || [],
      permissions: payload.permissions || [],
    };
  }
}

