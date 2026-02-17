import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';

export enum CustomerRankEnum {
  SILVER = 'SILVER',
  GOLD = 'GOLD',
}

class CustomerAddress {
  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Đường' })
  street?: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Thành phố' })
  city?: string;
}

@Schema({ timestamps: true, collection: 'customers' })
export class CustomerDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true, unique: true, index: true })
  @ApiProperty({ description: 'Số điện thoại (duy nhất)' })
  phone: string;

  @Prop({ type: String })
  @ApiPropertyOptional({ description: 'Họ tên' })
  fullName?: string;

  @Prop({ type: CustomerAddress })
  @ApiPropertyOptional({ description: 'Địa chỉ' })
  address?: CustomerAddress;

  @Prop({ type: Number, default: 0 })
  @ApiPropertyOptional({ description: 'Điểm tích lũy', default: 0 })
  loyaltyPoints?: number;

  @Prop({ type: String, enum: CustomerRankEnum })
  @ApiPropertyOptional({ description: 'Hạng khách hàng', enum: CustomerRankEnum })
  rank?: CustomerRankEnum;

  @Prop({ type: Types.Decimal128, default: 0 })
  @ApiPropertyOptional({ description: 'Tổng chi tiêu', default: 0 })
  totalSpent?: Types.Decimal128;

  @Prop({ type: Date })
  @ApiPropertyOptional({ description: 'Lần mua gần nhất' })
  lastPurchase?: Date;
}

export const CustomerSchema = SchemaFactory.createForClass(CustomerDocument);
