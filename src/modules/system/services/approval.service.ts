import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Approval } from '../entities/approval.entity';

@Injectable()
export class ApprovalService extends BaseService<Approval> {
  constructor(
    @InjectRepository(Approval)
    private readonly approvalRepository: Repository<Approval>,
  ) {
    super(approvalRepository);
  }

  async getStats() {
    const [pending, approved, rejected] = await Promise.all([
      this.approvalRepository.count({ where: { status: 'Pending' } }),
      this.approvalRepository.count({ where: { status: 'Approved' } }),
      this.approvalRepository.count({ where: { status: 'Rejected' } }),
    ]);

    return { pending, approved, rejected };
  }
}
