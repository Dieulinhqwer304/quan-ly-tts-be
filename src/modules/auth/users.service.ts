import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../common/services/base.service';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import * as bcrypt from 'bcrypt';
import { RoleName } from '../../common/constants/roles.enum';

@Injectable()
export class UsersService extends BaseService<User> {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {
    super(userRepository);
  }

  async create(data: any): Promise<User> {
    const { email, password, fullName, phone, avatarUrl, role } = data;

    if (!fullName) {
      throw new BadRequestException('Họ và tên là bắt buộc');
    }

    if (!password || String(password).trim().length < 6) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự');
    }

    // Kiểm tra email tồn tại
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại trong hệ thống rồi nhé!');
    }

    // Hash mật khẩu
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const user = this.userRepository.create({
      fullName,
      email,
      passwordHash,
      phone,
      avatarUrl,
      role: role || RoleName.TTS,
    });

    return await this.userRepository.save(user);
  }

  async findByEmail(email: string) {
    return await this.userRepository.findOne({
      where: { email },
      select: ['id', 'email', 'fullName', 'passwordHash', 'status', 'role'],
    });
  }

  async findOneWithRoles(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('User NOT found');
    }
    return user;
  }

  async updateLastLogin(id: string) {
    await this.userRepository.update(id, { lastLoginAt: new Date() });
  }
}
