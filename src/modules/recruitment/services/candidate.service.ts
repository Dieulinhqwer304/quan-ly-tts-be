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

  async getSummary(): Promise<Record<string, number>> {
    const rows = await this.candidateRepository
      .createQueryBuilder('c')
      .select('c.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('c.status')
      .getRawMany();

    const summary: Record<string, number> = { total: 0 };
    for (const row of rows) {
      summary[row.status] = Number(row.count);
      summary.total += Number(row.count);
    }

    // cv_dat = shortlisted + cv_screened
    summary['cv_dat'] = (summary['shortlisted'] || 0) + (summary['cv_screened'] || 0);

    return summary;
  }

  async convertToIntern(candidateId: string, mentorId: string, track?: string): Promise<any> {
    const candidate = await this.candidateRepository.findOne({
      where: { id: candidateId },
      relations: ['job'],
    });

    if (!candidate) {
      throw new NotFoundException('Candidate not found');
    }

    if (candidate.status === CandidateStatus.CONVERTED_TO_INTERN) {
      throw new ConflictException('Ứng viên này đã được chuyển thành thực tập sinh rồi nhé!');
    }

    const internRole = await this.roleRepository.findOne({
      where: { name: RoleName.INTERN },
    });
    if (!internRole) {
      throw new NotFoundException('Không tìm thấy Role "Intern" trong hệ thống bạn ơi!');
    }

    // 1. Tạo User mới cho Intern
    const newUser = await this.usersService.create({
      email: candidate.email,
      fullName: candidate.fullName,
      password: 'Intern@123', // Mật khẩu mặc định
      phone: candidate.phone,
      avatarUrl: candidate.avatarUrl,
      roles: [internRole],
    } as any);

    // 2. Tạo bản ghi Intern
    const intern = await this.internService.create({
      userId: newUser.id,
      candidateId: candidate.id,
      track: track || candidate.job?.title || 'General',
      mentorId: mentorId,
      department: candidate.job?.department || 'R&D',
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // Mặc định 3 tháng
      status: InternStatus.ACTIVE,
    } as any);

    // 3. Cập nhật trạng thái Candidate
    candidate.status = CandidateStatus.CONVERTED_TO_INTERN;
    candidate.userId = newUser.id;
    await this.candidateRepository.save(candidate);

    return {
      message: 'Chúc mừng! Đã chuyển đổi ứng viên thành thực tập sinh thành công! 🎉',
      internId: intern.id,
      userId: newUser.id,
      defaultPassword: 'Intern@123',
    };
  }
}
