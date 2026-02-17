import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { JobPosition } from '../entities/job-position.entity';

@Injectable()
export class JobPositionService extends BaseService<JobPosition> {
  constructor(
    @InjectRepository(JobPosition)
    private readonly jobPositionRepository: Repository<JobPosition>,
  ) {
    super(jobPositionRepository);
  }

  // Bổ sung thêm hàm sinh mã JOB tự động nếu cần
  async create(data: any): Promise<JobPosition> {
    const count = await this.jobPositionRepository.count();
    data.code = `JOB-${(count + 1).toString().padStart(3, '0')}`;
    return super.create(data);
  }
}
