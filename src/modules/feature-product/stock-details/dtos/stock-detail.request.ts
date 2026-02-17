import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStockDetailRequest {
  @IsString()
  @ApiProperty({ description: 'ID kho chứa hàng' })
  warehouseId: string;

  @IsString()
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: string;

  @IsString()
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số lượng thực trong kho', default: 0 })
  quantityOnHand?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số lượng đang giữ cho đơn Online', default: 0 })
  quantityCommitted?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Vị trí kệ' })
  binLocation?: string;
}

export class UpdateStockDetailRequest extends PartialType(CreateStockDetailRequest) {}

export class QueryStockDetailRequest {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số trang', default: 1 })
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số bản ghi mỗi trang', default: 10 })
  limit?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo ID kho' })
  warehouseId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo ID sản phẩm' })
  productId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo SKU biến thể' })
  variantSku?: string;
}
