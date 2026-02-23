import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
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
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {
    super(userRepository);
  }

  async create(data: any): Promise<User> {
    const { email, password, fullName, phone, avatarUrl, roles } = data;

    // Kiểm tra email tồn tại
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại trong hệ thống rồi nhé!');
    }

    // Hash mật khẩu
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password || '123456', salt);

    // Xử lý Roles: Nếu có truyền vào thì dùng, không thì lấy mặc định là 'candidate'
    let assignedRoles = roles;
    if (!assignedRoles || assignedRoles.length === 0) {
      const defaultRole = await this.roleRepository.findOne({ where: { name: RoleName.CANDIDATE } });
      if (!defaultRole) {
        throw new NotFoundException('Không tìm thấy Role mặc định (candidate). Vui lòng seed dữ liệu Role trước nhé!');
      }
      assignedRoles = [defaultRole];
    }

    const user = this.userRepository.create({
      fullName,
      email,
      passwordHash,
      phone,
      avatarUrl,
      roles: assignedRoles,
    });

    return await this.userRepository.save(user);
  }

  async findByEmail(email: string) {
    return await this.userRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
      select: ['id', 'email', 'fullName', 'passwordHash', 'status'],
    });
  }

  async findOneWithRoles(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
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
