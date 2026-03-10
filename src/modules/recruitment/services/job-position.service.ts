import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { JobPosition } from '../entities/job-position.entity';
import { CreateJobPositionDto, UpdateJobPositionDto } from '../dto/job-position.dto';
import { JobPositionStatus } from '../../../common/constants/status.enum';

@Injectable()
export class JobPositionService extends BaseService<JobPosition> {
  constructor(
    @InjectRepository(JobPosition)
    private readonly jobPositionRepository: Repository<JobPosition>,
  ) {
    super(jobPositionRepository);
  }

  // Bổ sung thêm hàm sinh mã JOB tự động nếu cần
  async create(data: CreateJobPositionDto): Promise<JobPosition> {
    const count = await this.jobPositionRepository.count();
    const code = `JOB-${(count + 1).toString().padStart(3, '0')}`;
    const incomingStatus = (data as unknown as { status?: JobPositionStatus }).status;
    const postedDate =
      incomingStatus === JobPositionStatus.JOB_OPEN ? new Date() : undefined;

    return super.create({ ...data, code, postedDate } as any);
  }

  async update(id: string, data: UpdateJobPositionDto): Promise<JobPosition> {
    const patch: UpdateJobPositionDto & { postedDate?: Date } = { ...data };

    if (data.status === JobPositionStatus.JOB_OPEN) {
      const current = await this.findOne(id);
      if (!current.postedDate) {
        patch.postedDate = new Date();
      }
    }

    return super.update(id, patch as any);
  }
}
