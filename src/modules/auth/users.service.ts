import { Injectable, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { RegisterDto } from '../dto/register.dto';
import * as bcrypt from 'bcrypt';
import { RoleName } from '../../../common/constants/roles.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async create(registerDto: RegisterDto) {
    const { email, password, fullName, phone } = registerDto;

    // Kiểm tra email tồn tại
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // Hash mật khẩu
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    // Mặc định gán role 'candidate' khi đăng ký mới
    const defaultRole = await this.roleRepository.findOne({ where: { name: RoleName.CANDIDATE } });
    if (!defaultRole) {
      throw new NotFoundException('Default role NOT found. Please seed roles first.');
    }

    const user = this.userRepository.create({
      fullName,
      email,
      passwordHash,
      phone,
      roles: [defaultRole],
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
