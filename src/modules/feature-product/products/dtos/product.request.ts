import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { RecordStatusEnum } from 'src/common/types/common.enum';

export class VariantProductRequest {
  @IsString()
  @ApiProperty({ description: 'Mã SKU của biến thể sản phẩm' })
  sku: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Mã vạch của biến thể sản phẩm' })
  barcode?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Tên của biến thể sản phẩm' })
  variantName?: string;

  @IsOptional()
  @ApiPropertyOptional({
    description: 'Thuộc tính biến thể (size, color, ...)',
    example: { size: 'M', color: 'Red' },
  })
  attributes?: Record<string, any>;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Giá nhập', default: 0 })
  costPrice?: number;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Giá bán lẻ', default: 0 })
  retailPrice?: number;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Số lượng tồn kho', default: 0 })
  stock?: number;
}

export class CreateProductRequest {
  @IsString()
  @ApiProperty({ description: 'Tên sản phẩm' })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'ID danh mục sản phẩm' })
  categoryId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Mô tả sản phẩm' })
  description?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Đơn vị tính sản phẩm' })
  baseUnit?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Danh sách ảnh sản phẩm',
    type: [String],
  })
  images?: string[];

  @IsEnum(RecordStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Trạng thái sản phẩm',
    enum: RecordStatusEnum,
    default: RecordStatusEnum.ACTIVE,
  })
  status?: RecordStatusEnum;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantProductRequest)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Danh sách biến thể sản phẩm',
    type: [VariantProductRequest],
  })
  variants?: VariantProductRequest[];
}

export class UpdateProductRequest extends PartialType(CreateProductRequest) {}

export class QueryProductRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tên sản phẩm' })
  search?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo danh mục' })
  categoryId?: string;

  @IsEnum(RecordStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái',
    enum: RecordStatusEnum,
  })
  status?: RecordStatusEnum;
}
