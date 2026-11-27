import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard, CurrentUser } from './jwt-auth.guard';

@Controller('admin/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.adminLogin(body.email, body.password);
  }

  @Get('accounts')
  @UseGuards(JwtAuthGuard)
  async getAccounts(@CurrentUser() requester: any) {
    const isSuper =
      requester?.roles?.includes('Super Admin') ||
      requester?.email === 'admin@example.com';
    if (!isSuper) {
      throw new ForbiddenException(
        'Only the super admin is allowed to access admin accounts.',
      );
    }
    return this.authService.listAdminAccounts();
  }

  @Post('accounts')
  @UseGuards(JwtAuthGuard)
  async createAccount(
    @CurrentUser() requester: any,
    @Body()
    body: {
      email: string;
      fullName: string;
      passwordHashOrPlain: string;
    },
  ) {
    const isSuper =
      requester?.roles?.includes('Super Admin') ||
      requester?.email === 'admin@example.com';
    if (!isSuper) {
      throw new ForbiddenException(
        'Only the super admin can create new admin accounts.',
      );
    }
    return this.authService.createAdminAccount(
      body.email,
      body.fullName,
      body.passwordHashOrPlain,
    );
  }

  @Patch('accounts/:id')
  @UseGuards(JwtAuthGuard)
  async updateAccount(
    @CurrentUser() requester: any,
    @Param('id') id: string,
    @Body()
    body: {
      email?: string;
      fullName?: string;
      password?: string;
    },
  ) {
    const isSuper =
      requester?.roles?.includes('Super Admin') ||
      requester?.email === 'admin@example.com';
    if (!isSuper) {
      throw new ForbiddenException(
        'Only the super admin can update admin accounts.',
      );
    }
    return this.authService.updateAdminAccount(
      id,
      body.email,
      body.fullName,
      body.password,
    );
  }

  @Delete('accounts/:id')
  @UseGuards(JwtAuthGuard)
  async deleteAccount(
    @CurrentUser() requester: any,
    @Param('id') id: string,
  ) {
    const isSuper =
      requester?.roles?.includes('Super Admin') ||
      requester?.email === 'admin@example.com';
    if (!isSuper) {
      throw new ForbiddenException(
        'Only the super admin can delete admin accounts.',
      );
    }
    return this.authService.deleteAdminAccount(id, requester.email);
  }
}

@Controller('auth')
export class AuthPublicController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.customerLogin(body.email, body.password);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body()
    body: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone?: string;
    },
  ) {
    return this.authService.customerRegister(
      body.email,
      body.password,
      body.firstName,
      body.lastName,
      body.phone,
    );
  }
}

