import { Injectable, NotFoundException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Candidate } from '../entities/candidate.entity';
import { UsersService } from '../../auth/users.service';
import { InternService } from '../../training/services/intern.service';
import { CandidateStatus, InternStatus } from '../../../common/constants/status.enum';
import { RoleName } from '../../../common/constants/roles.enum';
import { Role } from '../../auth/entities/role.entity';

@Injectable()
export class CandidateService extends BaseService<Candidate> {
  constructor(
    @InjectRepository(Candidate)
    private readonly candidateRepository: Repository<Candidate>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => InternService))
    private readonly internService: InternService,
    private readonly dataSource: DataSource,
  ) {
    super(candidateRepository);
  }

  async updateStatus(id: string, status: CandidateStatus): Promise<Candidate> {
    return await this.update(id, { status } as any);
  }

  async convertToIntern(candidateId: string, mentorId: string): Promise<any> {
    const candidate = await this.findOne(candidateId, { relations: ['job'] });

    if (candidate.status === CandidateStatus.CONVERTED_TO_INTERN) {
      throw new ConflictException('Ứng viên này đã được chuyển thành thực tập sinh rồi nhé!');
    }

    const internRole = await this.roleRepository.findOne({ where: { name: RoleName.INTERN } });
    if (!internRole) {
      throw new NotFoundException('Không tìm thấy Role "Intern" trong hệ thống bạn ơi!');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Tạo User mới cho Intern
      const newUser = await this.usersService.create({
        email: candidate.email,
        fullName: candidate.fullName,
        password: 'Intern@123', // Mật khẩu mặc định, sẽ bảo TTS đổi sau nhé!
        phone: candidate.phone,
        avatarUrl: candidate.avatarUrl,
        roles: [internRole],
      });

      // 2. Tạo bản ghi Intern
      const intern = await this.internService.create({
        userId: newUser.id,
        candidateId: candidate.id,
        track: candidate.job?.title || 'General',
        mentorId: mentorId,
        department: candidate.job?.department || 'R&D',
        startDate: new Date(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // Mặc định 3 tháng thực tập nè
        status: InternStatus.ACTIVE,
      } as any);

      // 3. Cập nhật trạng thái Candidate
      candidate.status = CandidateStatus.CONVERTED_TO_INTERN;
      candidate.userId = newUser.id;
      await queryRunner.manager.save(candidate);

      await queryRunner.commitTransaction();

      return {
        message: 'Chúc mừng! Đã chuyển đổi ứng viên thành thực tập sinh thành công rực rỡ! 🎉',
        internId: intern.id,
        userId: newUser.id,
        defaultPassword: 'Intern@123',
      };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
