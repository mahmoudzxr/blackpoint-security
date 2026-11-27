import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpsertSeoMetadataDto {
  @IsOptional()
  @IsString()
  metaTitle?: string;

  @IsOptional()
  @IsString()
  metaDescription?: string;

  @IsOptional()
  @IsString()
  canonicalUrl?: string;

  @IsOptional()
  @IsString()
  ogTitle?: string;

  @IsOptional()
  @IsString()
  ogDescription?: string;

  @IsOptional()
  @IsString()
  ogImageId?: string;

  @IsOptional()
  @IsString()
  robots?: string;

  @IsOptional()
  schemaJson?: any;

  @IsOptional()
  @IsString()
  focusKeyword?: string;

  @IsOptional()
  @IsArray()
  focusKeywords?: string[];
}
