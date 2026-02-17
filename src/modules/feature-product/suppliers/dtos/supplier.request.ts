import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSupplierRequest {
  @IsString()
  @ApiProperty({ description: 'Tên nhà cung cấp' })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Mã số thuế' })
  taxCode?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Người liên hệ' })
  contactPerson?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Số điện thoại' })
  phone?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Tổng tiền đang nợ', default: 0 })
  debtBalance?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Địa chỉ' })
  address?: string;
}

export class UpdateSupplierRequest extends PartialType(CreateSupplierRequest) {}

export class QuerySupplierRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tên nhà cung cấp' })
  search?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo mã số thuế' })
  taxCode?: string;
}
