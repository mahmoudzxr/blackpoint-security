import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async createWhatsAppOrder(dto: {
    customerName: string;
    phone: string;
    governorate: string;
    city: string;
    addressLine: string;
    notes?: string;
    items: Array<{
      productId: string;
      productName: string;
      price: number;
      quantity: number;
    }>;
    customerId?: string;
  }) {
    const orderCounter = await this.prisma.setting.findUnique({
      where: { namespace_key: { namespace: 'system', key: 'order_counter' } },
    });
    let counter = orderCounter ? parseInt(orderCounter.value, 10) : 1000;
    counter++;
    await this.prisma.setting.upsert({
      where: { namespace_key: { namespace: 'system', key: 'order_counter' } },
      create: { namespace: 'system', key: 'order_counter', value: String(counter), isPublic: false },
      update: { value: String(counter) },
    });

    const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `BP-${todayStr}-${counter}`;
    const trackingNumber = `TR-${Math.floor(100000 + Math.random() * 900000)}`;

    let shipping = 100;
    const gov = dto.governorate.trim().toLowerCase();
    if (gov.includes('cairo') || gov.includes('القاهرة') || gov.includes('giza') || gov.includes('الجيزة')) {
      shipping = 50;
    } else if (gov.includes('alex') || gov.includes('الإسكندرية')) {
      shipping = 70;
    }

    let subtotal = 0;
    const orderItems = dto.items.map((item) => {
      const lineTotal = item.price * item.quantity;
      subtotal += lineTotal;
      return {
        productId: item.productId,
        productNameSnapshot: item.productName,
        unitPriceAmount: item.price,
        quantity: item.quantity,
        lineTotalAmount: lineTotal,
      };
    });

    const total = subtotal + shipping;

    const guestDetail = await this.prisma.guestOrderDetail.create({
      data: {
        firstName: dto.customerName.split(' ')[0] || dto.customerName,
        lastName: dto.customerName.split(' ').slice(1).join(' ') || '',
        phone: dto.phone,
        governorate: dto.governorate,
        city: dto.city,
        addressLine: dto.addressLine,
        notes: dto.notes,
      },
    });

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        trackingNumber,
        status: 'pending_whatsapp_confirmation',
        whatsappStatus: 'generated',
        paymentMethod: 'cash_on_delivery',
        paymentStatus: 'unpaid',
        subtotalAmount: subtotal,
        shippingAmount: shipping,
        totalAmount: total,
        currencyCode: 'EGP',
        customerLocale: 'ar',
        notes: dto.notes,
        guestOrderDetailId: guestDetail.id,
        customerId: dto.customerId || null,
        items: {
          create: orderItems,
        },
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: 'pending_whatsapp_confirmation',
            note: 'Order created via WhatsApp checkout',
          },
        },
      },
      include: {
        items: true,
        guestDetail: true,
        statusHistory: true,
      },
    });

    const businessWhatsApp = process.env.BUSINESS_WHATSAPP || '201202799880';
    let messageText = `New Order\n\n`;
    messageText += `Order Number: ${orderNumber}\n`;
    messageText += `Tracking Number: ${trackingNumber}\n\n`;
    messageText += `Customer:\n${dto.customerName}\nPhone: ${dto.phone}\n\n`;
    messageText += `Address:\n${dto.governorate}, ${dto.city}\n${dto.addressLine}\n\n`;
    messageText += `Items:\n`;
    orderItems.forEach((item) => {
      messageText += `- ${item.quantity} x ${item.productNameSnapshot} - ${item.lineTotalAmount} EGP\n`;
    });
    messageText += `\nSubtotal: ${subtotal} EGP\n`;
    messageText += `Shipping: ${shipping} EGP\n`;
    messageText += `Total: ${total} EGP\n`;
    if (dto.notes) {
      messageText += `\nNotes:\n${dto.notes}\n`;
    }

    const whatsappUrl = `https://wa.me/${businessWhatsApp}?text=${encodeURIComponent(messageText)}`;
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      whatsappUrl,
      whatsappMessage: messageText,
    };
  }

  async trackOrder(trackingNumber: string) {
    const order = await this.prisma.order.findUnique({
      where: { trackingNumber },
      include: { statusHistory: { orderBy: { createdAt: 'asc' } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    return {
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      status: order.status,
      createdAt: order.createdAt,
      statusHistory: order.statusHistory,
    };
  }

  async findAllAdmin() {
    return this.prisma.order.findMany({
      include: {
        items: true,
        guestDetail: true,
        customer: true,
        statusHistory: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAdmin(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        guestDetail: true,
        customer: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, status: string, changedByAdminId?: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: status as any,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: status,
            changedByAdminId: changedByAdminId || null,
          },
        },
      },
      include: {
        items: true,
        guestDetail: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
    this.auditService.log({
      actorAdminId: changedByAdminId,
      action: 'update_status',
      entityType: 'order',
      entityId: id,
      beforeData: { status: order.status, whatsappStatus: order.whatsappStatus },
      afterData: { status: updated.status, whatsappStatus: updated.whatsappStatus },
    });
    return updated;
  }

  async updateWhatsAppStatus(id: string, whatsappStatus: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    const updated = await this.prisma.order.update({
      where: { id },
      data: { whatsappStatus: whatsappStatus as any },
    });
    this.auditService.log({
      action: 'update_whatsapp_status',
      entityType: 'order',
      entityId: id,
      beforeData: { status: order.status, whatsappStatus: order.whatsappStatus },
      afterData: { status: updated.status, whatsappStatus: updated.whatsappStatus },
    });
    return updated;
  }
}

