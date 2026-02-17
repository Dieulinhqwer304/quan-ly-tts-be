import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CustomerRankEnum } from '../schemas/customer.schema';

class CustomerAddressRequest {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Đường' })
  street?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Thành phố' })
  city?: string;
}

export class CreateCustomerRequest {
  @IsString()
  @ApiProperty({ description: 'Số điện thoại' })
  phone: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Họ tên' })
  fullName?: string;

  @ValidateNested()
  @IsOptional()
  @Type(() => CustomerAddressRequest)
  @ApiPropertyOptional({ description: 'Địa chỉ' })
  address?: CustomerAddressRequest;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Điểm tích lũy', default: 0 })
  loyaltyPoints?: number;

  @IsEnum(CustomerRankEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Hạng khách hàng', enum: CustomerRankEnum })
  rank?: CustomerRankEnum;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Tổng chi tiêu', default: 0 })
  totalSpent?: number;

  @IsDateString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lần mua gần nhất' })
  lastPurchase?: string;
}

export class UpdateCustomerRequest extends PartialType(CreateCustomerRequest) {}

export class QueryCustomerRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo tên/điện thoại' })
  search?: string;

  @IsEnum(CustomerRankEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo hạng', enum: CustomerRankEnum })
  rank?: CustomerRankEnum;
}
