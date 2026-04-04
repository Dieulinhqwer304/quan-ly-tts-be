import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Interview } from '../entities/interview.entity';
import { CandidateService } from './candidate.service';
import { CandidateStatus } from '../../../common/constants/status.enum';

@Injectable()
export class InterviewService extends BaseService<Interview> {
  constructor(
    @InjectRepository(Interview)
    private readonly interviewRepository: Repository<Interview>,
    private readonly candidateService: CandidateService,
  ) {
    super(interviewRepository);
  }

  async create(dto: any): Promise<Interview> {
    if (dto.format === 'online' && !dto.meetLink) {
      throw new BadRequestException('Phỏng vấn online cần link meet');
    }

    if (dto.format === 'in_person' && !dto.location) {
      throw new BadRequestException('Phỏng vấn offline cần địa điểm');
    }

    const start = new Date(dto.start);
    const end = new Date(dto.end);

    const isConflict = await this.isConflict(start, end);
    if (isConflict) {
      throw new BadRequestException('Khung giờ đã có lịch phỏng vấn');
    }

    const interview = await super.create(dto);

    // Automatically update candidate status when interview is scheduled
    if (dto.candidateId) {
      await this.candidateService.updateStatus(dto.candidateId, CandidateStatus.INTERVIEW_SCHEDULED);
    }

    return interview;
  }

  /**
   * Tạo hàng loạt lịch phỏng vấn, tự tính giờ cho mỗi ứng viên
   * startTime: "13:00", intervalMinutes: 30
   * → candidate 0: 13:00, candidate 1: 13:30, candidate 2: 14:00...
   */
  async createBatch(dto: {
    candidateIds: string[];
    jobId: string;
    interviewDate: string;
    startTime: string;
    intervalMinutes: number;
    format: string;
    location?: string;
    interviewerId?: string;
  }): Promise<{ interviews: Interview[]; schedule: { candidateId: string; time: string }[] }> {
    const [startHour, startMinute] = dto.startTime.split(':').map(Number);
    const interviews: Interview[] = [];
    const schedule: { candidateId: string; time: string }[] = [];

    for (let i = 0; i < dto.candidateIds.length; i++) {
      const totalMinutes = startHour * 60 + startMinute + i * dto.intervalMinutes;
      const hour = Math.floor(totalMinutes / 60);
      const minute = totalMinutes % 60;
      const interviewTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      const interview = await this.create({
        candidateId: dto.candidateIds[i],
        jobId: dto.jobId,
        interviewDate: dto.interviewDate,
        interviewTime,
        durationMinutes: dto.intervalMinutes,
        format: dto.format,
        location: dto.location,
        interviewerId: dto.interviewerId,
      });

      interviews.push(interview);
      schedule.push({ candidateId: dto.candidateIds[i], time: interviewTime });
    }

    return { interviews, schedule };
  }

  private async isConflict(start: Date, end: Date) {
    const count = await this.interviewRepository
      .createQueryBuilder('i')
      .where('i.start < :end AND i.end > :start', { start, end })
      .getCount();

    return count > 0;
  }

  async update(id: string, dto: any) {
    if (dto.format === 'online' && !dto.meetLink) {
      throw new BadRequestException('Phỏng vấn online cần link meet');
    }

    if (dto.format === 'in_person' && !dto.location) {
      throw new BadRequestException('Phỏng vấn offline cần địa điểm');
    }

    return super.update(id, dto);
  }
}
