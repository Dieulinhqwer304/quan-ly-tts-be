import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';
import { ProductDocument } from '../../products/schemas/product.schema';
import { StockDocument } from '../../stocks/schemas/stock.schema';

@Schema({ timestamps: true, collection: 'stock_details' })
export class StockDetailDocument extends AbstractBaseSchema {
  @Prop({ type: Types.ObjectId, ref: StockDocument.name, required: true })
  @ApiProperty({ description: 'ID kho chứa hàng' })
  warehouseId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: ProductDocument.name, required: true })
  @ApiProperty({ description: 'ID sản phẩm' })
  productId: Types.ObjectId;

  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'SKU biến thể' })
  variantSku: string;

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Số lượng thực trong kho', default: 0 })
  quantityOnHand: number;

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Số lượng đang giữ cho đơn Online', default: 0 })
  quantityCommitted: number;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Vị trí kệ' })
  binLocation?: string;

  @Prop({ type: Date, default: Date.now })
  @ApiPropertyOptional({ description: 'Thời gian cập nhật tồn kho' })
  lastUpdated?: Date;
}

export const StockDetailSchema = SchemaFactory.createForClass(StockDetailDocument);
