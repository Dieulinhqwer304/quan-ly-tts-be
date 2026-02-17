import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';
import { SupplierDocument } from '../../suppliers/schemas/supplier.schema';
import { StockDocument } from '../../stocks/schemas/stock.schema';

export enum PurchaseOrderStatusEnum {
  DRAFT = 'DRAFT',
  ORDERED = 'ORDERED',
  RECEIVED = 'RECEIVED',
  CANCELLED = 'CANCELLED',
}

export class PurchaseOrderItem {
  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: Types.ObjectId;

  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Tên sản phẩm snapshot' })
  productName?: string;

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Số lượng đặt' })
  quantityOrdered: number;

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Số lượng đã nhận' })
  quantityReceived: number;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Giá nhập' })
  importPrice: Types.Decimal128;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiProperty({ description: 'Thành tiền dòng' })
  totalLine: Types.Decimal128;
}

@Schema({ timestamps: true, collection: 'purchase_orders' })
export class PurchaseOrderDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Mã phiếu nhập' })
  poCode: string;

  @Prop({ type: Types.ObjectId, ref: SupplierDocument.name, required: true })
  @ApiProperty({ description: 'ID nhà cung cấp' })
  supplierId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: StockDocument.name, required: true })
  @ApiProperty({ description: 'ID kho nhập hàng' })
  warehouseId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  @ApiProperty({ description: 'ID người tạo phiếu' })
  creatorId: Types.ObjectId;

  @Prop({ type: String, enum: PurchaseOrderStatusEnum, default: PurchaseOrderStatusEnum.DRAFT })
  @ApiProperty({ description: 'Trạng thái phiếu nhập', enum: PurchaseOrderStatusEnum })
  status: PurchaseOrderStatusEnum;

  @Prop({ type: Date })
  @ApiPropertyOptional({ description: 'Ngày dự kiến nhận' })
  expectedDate?: Date;

  @Prop({ type: [PurchaseOrderItem], default: [] })
  @ApiPropertyOptional({ description: 'Danh sách sản phẩm nhập', type: [PurchaseOrderItem] })
  items: PurchaseOrderItem[];

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiPropertyOptional({ description: 'Tổng tiền phiếu nhập' })
  totalAmount?: Types.Decimal128;
}

export const PurchaseOrderSchema = SchemaFactory.createForClass(PurchaseOrderDocument);
