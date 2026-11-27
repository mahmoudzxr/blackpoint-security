import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CurrentAdmin, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { CreateWhatsAppOrderDto, UpdateOrderStatusDto } from './dto';

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('admin/orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('orders.read')
  async getAllOrders() {
    return this.ordersService.findAllAdmin();
  }

  @Get('admin/orders/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('orders.read')
  async getOrderById(@Param('id') id: string) {
    return this.ordersService.findByIdAdmin(id);
  }

  @Get('orders/track/:trackingNumber')
  async trackOrder(@Param('trackingNumber') trackingNumber: string) {
    return this.ordersService.trackOrder(trackingNumber);
  }

  @Post('checkout/whatsapp')
  async createWhatsAppOrder(@Body() dto: CreateWhatsAppOrderDto) {
    return this.ordersService.createWhatsAppOrder(dto);
  }

  @Patch('admin/orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions('orders.update')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    if (dto.status) {
      return this.ordersService.updateStatus(id, dto.status, adminId);
    }
    if (dto.whatsappStatus) {
      return this.ordersService.updateWhatsAppStatus(id, dto.whatsappStatus);
    }
  }
}

