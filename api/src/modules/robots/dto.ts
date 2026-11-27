import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateRobotsRuleDto {
  @IsString()
  userAgent: string;

  @IsString()
  ruleType: string;

  @IsString()
  path: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}

export class UpdateRobotsRuleDto {
  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsString()
  ruleType?: string;

  @IsOptional()
  @IsString()
  path?: string;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}

