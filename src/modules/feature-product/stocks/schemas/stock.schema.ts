import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';

export enum StockTypeEnum {
  STORE = 'STORE',
  CENTRAL_WAREHOUSE = 'CENTRAL_WAREHOUSE',
}

@Schema({ timestamps: true, collection: 'stocks' })
export class StockDocument extends AbstractBaseSchema {
  @Prop({ type: String, required: true })
  @ApiProperty({ description: 'Tên kho' })
  name: string;

  @Prop({ type: String })
  @ApiProperty({ description: 'Địa chỉ kho' })
  address: string;

  @Prop({ type: String })
  @ApiProperty({ description: 'Số điện thoại liên hệ' })
  phone: string;

  @Prop({ type: String, enum: StockTypeEnum, required: true })
  @ApiProperty({ description: 'Loại kho', enum: StockTypeEnum })
  type: StockTypeEnum;
}

export const StockSchema = SchemaFactory.createForClass(StockDocument);
