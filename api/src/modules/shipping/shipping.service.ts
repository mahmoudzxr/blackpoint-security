import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateShippingZoneDto, UpdateShippingZoneDto } from './dto';

@Injectable()
export class ShippingService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.shippingZone.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const zone = await this.prisma.shippingZone.findUnique({ where: { id } });
    if (!zone) throw new NotFoundException('Shipping zone not found');
    return zone;
  }

  async create(dto: CreateShippingZoneDto) {
    return this.prisma.shippingZone.create({
      data: {
        name: dto.name,
        code: dto.code,
        costAmount: dto.costAmount,
        currencyCode: dto.currencyCode ?? 'EGP',
        isEnabled: dto.isEnabled ?? true,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: string, dto: UpdateShippingZoneDto) {
    await this.findById(id);
    return this.prisma.shippingZone.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.code !== undefined && { code: dto.code }),
        ...(dto.costAmount !== undefined && { costAmount: dto.costAmount }),
        ...(dto.currencyCode !== undefined && { currencyCode: dto.currencyCode }),
        ...(dto.isEnabled !== undefined && { isEnabled: dto.isEnabled }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.shippingZone.delete({ where: { id } });
  }
}

