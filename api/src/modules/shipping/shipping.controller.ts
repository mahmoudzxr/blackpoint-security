import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ShippingService } from './shipping.service';
import { CreateShippingZoneDto, UpdateShippingZoneDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';

@Controller('admin/shipping-zones')
@UseGuards(JwtAuthGuard)
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get()
  @RequirePermissions('shipping.read')
  findAll() {
    return this.shippingService.findAll();
  }

  @Get(':id')
  @RequirePermissions('shipping.read')
  findOne(@Param('id') id: string) {
    return this.shippingService.findById(id);
  }

  @Post()
  @RequirePermissions('shipping.create')
  create(@Body() dto: CreateShippingZoneDto) {
    return this.shippingService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('shipping.update')
  update(@Param('id') id: string, @Body() dto: UpdateShippingZoneDto) {
    return this.shippingService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('shipping.delete')
  remove(@Param('id') id: string) {
    return this.shippingService.remove(id);
  }
}

