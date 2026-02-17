import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Schema({ _id: false })
export class VariantProductDocument {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Mã SKU của biến thể sản phẩm' })
  sku: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Mã vạch của biến thể sản phẩm' })
  barcode: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Tên của biến thể sản phẩm' })
  variantName: string;

  @Prop({ type: Object, default: {} })
  @ApiPropertyOptional({
    description: 'Thuộc tính biến thể (size, color, ...)',
    example: { size: 'M', color: 'Red' },
  })
  attributes: {
    size?: string;
    color?: string;
    [key: string]: any;
  };

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Giá nhập' })
  costPrice: number;

  @Prop({ type: Number, default: 0 })
  @ApiProperty({ description: 'Giá bán lẻ' })
  retailPrice: number;

  @Prop({ type: Number, default: 0 })
  @ApiPropertyOptional({ description: 'Số lượng tồn kho' })
  stock: number;
}

export const VariantProductSchema = SchemaFactory.createForClass(VariantProductDocument);
