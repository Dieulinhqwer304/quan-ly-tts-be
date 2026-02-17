import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCategoryRequest {
  @IsString()
  @ApiProperty({ description: 'Tên danh mục' })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'ID danh mục cha' })
  parentId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Mô tả danh mục' })
  description?: string;
}

export class UpdateCategoryRequest extends PartialType(CreateCategoryRequest) {}

export class QueryCategoryRequest {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số trang', default: 1 })
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số lượng bản ghi mỗi trang', default: 10 })
  limit?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tên danh mục' })
  search?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo danh mục cha' })
  parentId?: string;
}
