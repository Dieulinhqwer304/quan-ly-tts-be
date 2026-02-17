import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';

export enum OrderStatusEnum {
  COMPLETED = 'COMPLETED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED',
}

export enum PaymentMethodEnum {
  CASH = 'CASH',
  CARD = 'CARD',
  QR = 'QR',
}

export class OrderItem {
  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: Types.ObjectId;

  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @Prop({ type: String })
  @ApiProperty({ description: 'Tên sản phẩm snapshot' })
  productName: string;

  @Prop({ type: String })
  @ApiProperty({ description: 'Tên biến thể snapshot' })
  variantName: string;

  @Prop({ type: Number, default: 1 })
  @ApiProperty({ description: 'Số lượng' })
  quantity: number;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Đơn giá bán' })
  unitPrice: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Giá gốc trước giảm' })
  originalPrice: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Chiết khấu dòng' })
  discount: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Thành tiền dòng' })
  totalLine: Types.Decimal128;

  @Prop({ type: String })
  @ApiProperty({ description: 'Ghi chú dòng' })
  note: string;
}

export class PaymentMethod {
  @Prop({ type: String, enum: PaymentMethodEnum, required: true })
  @ApiProperty({ description: 'Phương thức thanh toán', enum: PaymentMethodEnum })
  method: PaymentMethodEnum;

  @Prop({ type: Types.Decimal128, required: true })
  @ApiProperty({ description: 'Số tiền thanh toán' })
  amount: Types.Decimal128;
}

@Schema({ timestamps: true, collection: 'orders' })
export class OrderDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Mã đơn hàng' })
  orderCode: string;

  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID ca bán' })
  shiftId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID nhân viên tạo đơn' })
  employeeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  @ApiProperty({ description: 'ID khách hàng (có thể null)' })
  customerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID cửa hàng' })
  storeId: Types.ObjectId;

  @Prop({ type: [OrderItem], default: [] })
  @ApiProperty({ description: 'Danh sách sản phẩm', type: [OrderItem] })
  items: OrderItem[];

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Tổng tiền hàng' })
  subTotal: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Tổng giảm giá' })
  discountTotal: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Thuế' })
  taxTotal: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Số tiền cuối cùng' })
  finalAmount: Types.Decimal128;

  @Prop({ type: [PaymentMethod], default: [] })
  @ApiProperty({ description: 'Các phương thức thanh toán', type: [PaymentMethod] })
  paymentMethods: PaymentMethod[];

  @Prop({ type: String, enum: OrderStatusEnum, default: OrderStatusEnum.PENDING })
  @ApiProperty({ description: 'Trạng thái đơn hàng', enum: OrderStatusEnum })
  status: OrderStatusEnum;
}

export const OrderSchema = SchemaFactory.createForClass(OrderDocument);
