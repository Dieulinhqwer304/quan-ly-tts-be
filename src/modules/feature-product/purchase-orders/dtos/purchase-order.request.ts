import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsArray, IsDateString, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PurchaseOrderStatusEnum } from '../schemas/purchase-order.schema';

export class PurchaseOrderItemRequest {
  @IsString()
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: string;

  @IsString()
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Tên sản phẩm snapshot' })
  productName?: string;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'Số lượng đặt' })
  quantityOrdered: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số lượng đã nhận', default: 0 })
  quantityReceived?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Giá nhập' })
  importPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Thành tiền dòng' })
  totalLine?: number;
}

export class CreatePurchaseOrderRequest {
  @IsString()
  @ApiProperty({ description: 'Mã phiếu nhập' })
  poCode: string;

  @IsString()
  @ApiProperty({ description: 'ID nhà cung cấp' })
  supplierId: string;

  @IsString()
  @ApiProperty({ description: 'ID kho nhập hàng' })
  warehouseId: string;

  @IsString()
  @ApiProperty({ description: 'ID người tạo phiếu' })
  creatorId: string;

  @IsEnum(PurchaseOrderStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'Trạng thái phiếu nhập',
    enum: PurchaseOrderStatusEnum,
    default: PurchaseOrderStatusEnum.DRAFT,
  })
  status?: PurchaseOrderStatusEnum;

  @IsDateString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Ngày dự kiến nhận' })
  expectedDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderItemRequest)
  @ApiProperty({ description: 'Danh sách sản phẩm nhập', type: [PurchaseOrderItemRequest] })
  items: PurchaseOrderItemRequest[];

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Tổng tiền phiếu nhập' })
  totalAmount?: number;
}

export class UpdatePurchaseOrderRequest extends PartialType(CreatePurchaseOrderRequest) {}

export class QueryPurchaseOrderRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo mã phiếu nhập' })
  search?: string;

  @IsEnum(PurchaseOrderStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo trạng thái', enum: PurchaseOrderStatusEnum })
  status?: PurchaseOrderStatusEnum;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo nhà cung cấp' })
  supplierId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo kho nhập' })
  warehouseId?: string;
}
