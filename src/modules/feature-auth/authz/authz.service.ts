import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { AuthRole, RecordStatusEnum } from '../../../common/types/common.enum.js';
import { ErrorException } from '../../../common/exceptions/errror.exception.js';
import { ErrorCode } from '../../../common/types/error-code.js';
import { AbstractBaseService } from '../../../providers/abstract-base/abstract-base.service.js';
import { UserDocument } from '../user/schemas/user.schema.js';
import { LoginRequest } from './dtos/login.request.js';
import { RefreshTokenRequest } from './dtos/refresh.request.js';
import { AuthzDocument } from './schemas/authz.schema.js';
import { AuthJwtPayload, JwtUser } from './types/authz.types.js';

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-base-to-string */
@Injectable()
export class AuthzService extends AbstractBaseService<AuthzDocument> {
  constructor(
    @InjectModel(AuthzDocument.name)
    private readonly authzModel: Model<AuthzDocument>,

    @InjectModel(UserDocument.name)
    private readonly userModel: Model<UserDocument>,

    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    super(authzModel);

    void this.seedSuperAdmin();
  }

  async seedSuperAdmin() {
    Logger.log('Seeding super admin...');
    const superAdmin = await this.userModel.findOne({ email: 'superadmin@gmail.com' }).lean();

    if (!superAdmin) {
      Logger.log('Super admin not found, creating...');

      const superAdmin = await this.userModel.create({
        email: 'superadmin@gmail.com',
        fullName: 'Super Admin',
        phoneNumber: '0909090909',
        address: '1234567890',
        age: '20',
        gender: 'male',
        role: AuthRole.SUPER_ADMIN,
        status: RecordStatusEnum.ACTIVE,
      });

      const authz = await this.authzModel.create({
        username: 'superadmin',
        password: await bcrypt.hash('123456', 10),
        userId: superAdmin._id,
      });

      Logger.log('Super admin created successfully', { superAdmin, authz });
    } else {
      Logger.log('Super admin already exists');
    }
  }

  async login(dto: LoginRequest) {
    const { password, username } = dto;

    const authz = await this.getAuthzByUsername(username);

    if (!authz) {
      throw new ErrorException({
        code: ErrorCode.AUTHZ_NOT_FOUND,
        message: 'Tài khoản không tồn tại',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, authz.password);

    if (!isPasswordValid) {
      throw new ErrorException({
        code: ErrorCode.PASSWORD_INVALID,
        message: 'Mật khẩu không chính xác',
      });
    }

    const user = await this.userModel.findOne({ _id: authz.userId, isDeleted: false }).lean();

    if (!user) {
      throw new ErrorException({
        code: ErrorCode.USER_NOT_FOUND,
        message: 'Người dùng không tồn tại',
      });
    }

    const payload: AuthJwtPayload = {
      email: user.email,
      role: user.role,
      sub: user._id.toString(),
      permissionId: user.permissionId,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
    };
  }

  async refreshToken(dto: RefreshTokenRequest) {
    const { refreshToken } = dto;

    const decoded = this.jwtService.verify(refreshToken);

    if (!decoded) {
      throw new ErrorException({
        code: ErrorCode.INVALID_TOKEN,
        message: 'Token không hợp lệ',
      });
    }

    const payload: AuthJwtPayload = {
      email: decoded.email,
      role: decoded.role,
      sub: decoded.sub,
      permissionId: decoded.permissionId,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
    };
  }

  async getAuthzByUsername(username: string) {
    const authz = await this.authzModel.findOne({ username, isDeleted: false }).populate('userId').lean();

    if (!authz) {
      return null;
    }

    return authz;
  }

  async getProfileUser(authz: JwtUser) {
    const user = await this.userModel.findOne({ _id: authz.userId, isDeleted: false }).lean();

    if (!user) {
      throw new ErrorException({
        code: ErrorCode.USER_NOT_FOUND,
        message: 'Người dùng không tồn tại',
      });
    }

    return user;
  }
}
