import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { RecordStatusEnum } from 'src/common/types/common.enum';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';
import { VariantProductDocument, VariantProductSchema } from './variant-product.schema';

@Schema({ timestamps: true, collection: 'products' })
export class ProductDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Tên sản phẩm' })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'CategoryDocument' })
  @ApiPropertyOptional({ description: 'ID danh mục sản phẩm' })
  categoryId: Types.ObjectId;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Mô tả sản phẩm' })
  description: string;

  @Prop({ type: String })
  @ApiProperty({ description: 'Đơn vị tính sản phẩm' })
  baseUnit: string;

  @Prop({ type: [String], default: [] })
  @ApiPropertyOptional({
    description: 'Danh sách ảnh sản phẩm',
    type: [String],
  })
  images: string[];

  @Prop({ type: String, enum: RecordStatusEnum, default: RecordStatusEnum.ACTIVE })
  @ApiProperty({ description: 'Trạng thái sản phẩm', enum: RecordStatusEnum })
  status: RecordStatusEnum;

  @Prop({ type: [VariantProductSchema], default: [] })
  @ApiPropertyOptional({
    description: 'Danh sách biến thể sản phẩm',
    type: [VariantProductDocument],
  })
  variants: VariantProductDocument[];
}

export const ProductSchema = SchemaFactory.createForClass(ProductDocument);
