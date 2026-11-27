import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateRedirectDto {
  @IsString()
  sourcePath: string;

  @IsString()
  targetPath: string;

  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}

export class UpdateRedirectDto {
  @IsOptional()
  @IsString()
  sourcePath?: string;

  @IsOptional()
  @IsString()
  targetPath?: string;

  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}

