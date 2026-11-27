import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateShippingZoneDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsNumber()
  costAmount: number;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class UpdateShippingZoneDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsNumber()
  costAmount?: number;

  @IsOptional()
  @IsString()
  currencyCode?: string;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

