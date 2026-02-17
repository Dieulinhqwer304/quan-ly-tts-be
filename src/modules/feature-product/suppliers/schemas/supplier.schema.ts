import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';

@Schema({ timestamps: true, collection: 'suppliers' })
export class SupplierDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Tên nhà cung cấp' })
  name: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Mã số thuế' })
  taxCode?: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Người liên hệ' })
  contactPerson?: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Số điện thoại' })
  phone?: string;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiPropertyOptional({ description: 'Tổng tiền đang nợ', default: 0 })
  debtBalance?: Types.Decimal128;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Địa chỉ' })
  address?: string;
}

export const SupplierSchema = SchemaFactory.createForClass(SupplierDocument);
