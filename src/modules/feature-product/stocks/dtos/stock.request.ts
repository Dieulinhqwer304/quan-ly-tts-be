import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { StockTypeEnum } from '../schemas/stock.schema';

export class CreateStockRequest {
  @IsString()
  @ApiProperty({ description: 'Tên kho' })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Địa chỉ kho' })
  address?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Số điện thoại liên hệ' })
  phone?: string;

  @IsEnum(StockTypeEnum)
  @ApiProperty({ description: 'Loại kho', enum: StockTypeEnum })
  type: StockTypeEnum;
}

export class UpdateStockRequest extends PartialType(CreateStockRequest) {}

export class QueryStockRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tên kho' })
  search?: string;

  @IsEnum(StockTypeEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo loại kho', enum: StockTypeEnum })
  type?: StockTypeEnum;
}
