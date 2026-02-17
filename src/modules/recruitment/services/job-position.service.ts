import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { JobPosition } from '../entities/job-position.entity';
import { CreateJobPositionDto } from '../dto/job-position.dto';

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
    return super.create({ ...data, code } as any);
  }
}
