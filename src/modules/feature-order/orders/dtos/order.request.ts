import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatusEnum, PaymentMethodEnum } from '../schemas/order.schema';

export class OrderItemRequest {
  @IsString()
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: string;

  @IsString()
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @IsString()
  @ApiProperty({ description: 'Tên sản phẩm snapshot' })
  productName: string;

  @IsString()
  @ApiProperty({ description: 'Tên biến thể snapshot' })
  variantName: string;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'Số lượng' })
  quantity: number;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'Đơn giá bán' })
  unitPrice: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Giá gốc trước giảm' })
  originalPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Chiết khấu dòng' })
  discount?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Thành tiền dòng' })
  totalLine?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'Ghi chú' })
  note?: string;
}

export class PaymentMethodRequest {
  @IsEnum(PaymentMethodEnum)
  @ApiProperty({ description: 'Phương thức thanh toán', enum: PaymentMethodEnum })
  method: PaymentMethodEnum;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'Số tiền thanh toán' })
  amount: number;
}

export class CreateOrderRequest {
  @IsString()
  @ApiProperty({ description: 'Mã đơn hàng' })
  orderCode: string;

  @IsString()
  @ApiProperty({ description: 'ID ca bán' })
  shiftId: string;

  @IsString()
  @ApiProperty({ description: 'ID nhân viên tạo đơn' })
  employeeId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ description: 'ID khách hàng' })
  customerId?: string;

  @IsString()
  @ApiProperty({ description: 'ID cửa hàng' })
  storeId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequest)
  @ApiProperty({ description: 'Danh sách sản phẩm', type: [OrderItemRequest] })
  items: OrderItemRequest[];

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Tổng tiền hàng' })
  subTotal?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Tổng giảm giá' })
  discountTotal?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Thuế' })
  taxTotal?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Số tiền cuối cùng' })
  finalAmount?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentMethodRequest)
  @ApiPropertyOptional({ description: 'Các phương thức thanh toán', type: [PaymentMethodRequest] })
  paymentMethods?: PaymentMethodRequest[];

  @IsEnum(OrderStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Trạng thái đơn hàng', enum: OrderStatusEnum, default: OrderStatusEnum.PENDING })
  status?: OrderStatusEnum;
}

export class UpdateOrderRequest extends PartialType(CreateOrderRequest) {}

export class QueryOrderRequest {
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
  @ApiPropertyOptional({ description: 'Tìm kiếm theo mã đơn' })
  search?: string;

  @IsEnum(OrderStatusEnum)
  @IsOptional()
  @ApiPropertyOptional({ description: 'Lọc theo trạng thái', enum: OrderStatusEnum })
  status?: OrderStatusEnum;
}
