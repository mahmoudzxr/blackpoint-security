import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class UpsertSettingDto {
  @IsString()
  @IsNotEmpty()
  value: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsString()
  @IsOptional()
  namespace?: string;
}

