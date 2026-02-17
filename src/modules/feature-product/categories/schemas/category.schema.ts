import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';

@Schema({ timestamps: true, collection: 'categories' })
export class CategoryDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Tên danh mục' })
  name: string;

  @Prop({ type: Types.ObjectId, ref: CategoryDocument.name, default: null })
  @ApiPropertyOptional({ description: 'ID danh mục cha' })
  parentId?: Types.ObjectId;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Mô tả danh mục' })
  description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(CategoryDocument);
