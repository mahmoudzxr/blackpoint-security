import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateContactMessageDto,
  UpdateContactMessageStatusDto,
} from './dto';

@Injectable()
export class ContactMessagesService {
  constructor(private prisma: PrismaService) {}

  private mapMessage(record: any) {
    if (!record) return null;
    const details =
      record.details && typeof record.details === 'object'
        ? (record.details as Record<string, any>)
        : {};
    return {
      ...record,
      status: details.status || 'new',
      category:
        details.category ||
        record.subject ||
        (record.type === 'quote'
          ? 'Quote Request'
          : record.type === 'solution'
            ? 'Installation Request'
            : 'General Inquiry'),
      companyName: details.companyName || null,
      productId: details.productId || null,
      productName: details.productName || details.productSlug || null,
      quantity: details.quantity ?? null,
      adminNotes: details.adminNotes || null,
      updatedAt: details.updatedAt || record.createdAt,
      details,
    };
  }

  async create(dto: CreateContactMessageDto) {
    const incomingDetails =
      dto.details && typeof dto.details === 'object' ? dto.details : {};
    const mergedDetails: Record<string, any> = {
      ...incomingDetails,
      status: incomingDetails.status || 'new',
      category:
        dto.category ||
        incomingDetails.category ||
        dto.subject ||
        (dto.type === 'quote'
          ? 'Quote Request'
          : dto.type === 'solution'
            ? 'Installation Request'
            : 'General Inquiry'),
      ...(dto.companyName ? { companyName: dto.companyName } : {}),
      ...(dto.productId ? { productId: dto.productId } : {}),
      ...(dto.productName ? { productName: dto.productName } : {}),
      ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
      updatedAt: new Date().toISOString(),
    };

    const created = await this.prisma.contactMessage.create({
      data: {
        type: dto.type,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        subject: dto.subject ?? dto.category ?? null,
        message: dto.message ?? null,
        details: mergedDetails,
      },
    });
    return this.mapMessage(created);
  }

  async findAll() {
    const list = await this.prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return list.map((m) => this.mapMessage(m));
  }

  async updateStatus(id: string, dto: UpdateContactMessageStatusDto) {
    const msg = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!msg) throw new NotFoundException('Message not found');

    const existingDetails =
      msg.details && typeof msg.details === 'object'
        ? (msg.details as Record<string, any>)
        : {};
    const updatedDetails: Record<string, any> = {
      ...existingDetails,
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.adminNotes !== undefined ? { adminNotes: dto.adminNotes } : {}),
      updatedAt: new Date().toISOString(),
    };

    const updated = await this.prisma.contactMessage.update({
      where: { id },
      data: {
        details: updatedDetails,
        ...(dto.category !== undefined ? { subject: dto.category } : {}),
      },
    });
    return this.mapMessage(updated);
  }

  async remove(id: string) {
    const msg = await this.prisma.contactMessage.findUnique({ where: { id } });
    if (!msg) throw new NotFoundException('Message not found');
    return this.prisma.contactMessage.delete({ where: { id } });
  }
}
