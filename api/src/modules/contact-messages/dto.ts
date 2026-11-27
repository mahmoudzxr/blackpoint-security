import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsObject,
  IsNumber,
} from 'class-validator';

export class CreateContactMessageDto {
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  companyName?: string;

  @IsString()
  @IsOptional()
  productId?: string;

  @IsString()
  @IsOptional()
  productName?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsOptional()
  message?: string;

  @IsObject()
  @IsOptional()
  details?: Record<string, any>;
}

export class UpdateContactMessageStatusDto {
  @IsString()
  @IsOptional()
  status?: 'new' | 'in_progress' | 'responded' | 'closed';

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  adminNotes?: string;
}
