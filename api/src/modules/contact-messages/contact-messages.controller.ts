import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ContactMessagesService } from './contact-messages.service';
import {
  CreateContactMessageDto,
  UpdateContactMessageStatusDto,
} from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermissions } from '../auth/permissions.decorator';

@Controller()
export class ContactMessagesController {
  constructor(private readonly service: ContactMessagesService) { }

  @Post('contact-messages')
  create(@Body() dto: CreateContactMessageDto) {
    return this.service.create(dto);
  }

  @Get('admin/contact-messages')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.read')
  findAll() {
    return this.service.findAll();
  }

  @Patch('admin/contact-messages/:id')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateContactMessageStatusDto,
  ) {
    return this.service.updateStatus(id, dto);
  }

  @Delete('admin/contact-messages/:id')
  @UseGuards(JwtAuthGuard)
  @RequirePermissions('settings.update')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
