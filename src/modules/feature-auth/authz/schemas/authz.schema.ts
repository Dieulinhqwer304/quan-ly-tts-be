import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { AbstractBaseSchema } from 'src/providers/abstract-base/abstract-base.entity';
import { UserDocument } from '../../user/schemas/user.schema';
import { ProviderTypeEnum } from '../types/authz.types';

@Schema({ collection: 'auths', timestamps: true })
export class AuthzDocument extends AbstractBaseSchema {
  // Mật khẩu
  @Prop({ type: String })
  @ApiProperty()
  password: string;

  // Tên đăng nhập
  @Prop({ type: String, unique: true, index: true })
  @ApiProperty()
  username: string;

  // ID người dùng
  @Prop({ type: Types.ObjectId, ref: UserDocument.name })
  @ApiProperty()
  userId: Types.ObjectId;

  // Loại xác thức
  @Prop({ type: String, enum: ProviderTypeEnum })
  @ApiProperty({ enum: ProviderTypeEnum, type: String })
  provider: ProviderTypeEnum;

  // Trạng thái xác thực
  @Prop({ type: Boolean })
  @ApiProperty()
  isVerified: boolean;

  // Lần đăng nhập cuối
  @Prop({ type: Number })
  @ApiProperty()
  lastLogin: number;

  // Mã xác thực 2 lớp
  @Prop({ type: String })
  @ApiProperty()
  twoFactorSecret: string;
}

export const AuthzSchema = SchemaFactory.createForClass(AuthzDocument);
