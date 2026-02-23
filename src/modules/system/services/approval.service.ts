import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Approval } from '../entities/approval.entity';
import { RecruitmentPlan } from '../../recruitment/entities/recruitment-plan.entity';
import { Candidate } from '../../recruitment/entities/candidate.entity';
import { RecruitmentPlanStatus, CandidateStatus } from '../../../common/constants/status.enum';

@Injectable()
export class ApprovalService extends BaseService<Approval> {
  constructor(
    @InjectRepository(Approval)
    private readonly approvalRepository: Repository<Approval>,
    @InjectRepository(RecruitmentPlan)
    private readonly planRepository: Repository<RecruitmentPlan>,
    @InjectRepository(Candidate)
    private readonly candidateRepository: Repository<Candidate>,
  ) {
    super(approvalRepository);
  }

  async update(id: string, data: any): Promise<Approval> {
    const approval = await this.findOne(id);
    const updatedApproval = await super.update(id, data);

    // Xử lý logic nghiệp vụ khi Giám đốc phê duyệt/từ chối
    if (approval.type === 'Recruitment') {
      const isApproved = data.status === 'Approved';
      const planStatus = isApproved ? RecruitmentPlanStatus.PLAN_ACTIVE : RecruitmentPlanStatus.PLAN_REJECTED;

      await this.planRepository.update(approval.entityId, {
        status: planStatus,
        rejectionReason: !isApproved ? data.notes : undefined,
        approvedBy: isApproved ? data.approverId : undefined,
        approvedAt: isApproved ? new Date() : undefined,
      });
    } else if (approval.type === 'Conversion') {
      const isApproved = data.status === 'Approved';
      const candidateStatus = isApproved ? CandidateStatus.CONVERTED_TO_INTERN : CandidateStatus.SHORTLISTED;
      await this.candidateRepository.update(approval.entityId, {
        status: candidateStatus,
        rejectionReason: !isApproved ? data.notes : undefined,
      });
    }

    return updatedApproval;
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
