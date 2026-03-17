import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Approval } from '../entities/approval.entity';
import { RecruitmentPlan } from '../../recruitment/entities/recruitment-plan.entity';
import { Candidate } from '../../recruitment/entities/candidate.entity';
import { RecruitmentPlanStatus, CandidateStatus } from '../../../common/constants/status.enum';

export type ApprovalUpdatePayload = {
  status: 'Approved' | 'Rejected' | 'Adjusting';
  notes?: string;
  approverId?: string;
};

type DirectorActionHistoryItem = {
  action: ApprovalUpdatePayload['status'];
  note?: string;
  actedAt: string;
  approverId?: string;
  previousStatus?: Approval['status'];
};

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

  async update(id: string, data: ApprovalUpdatePayload): Promise<Approval> {
    const approval = await this.findOne(id);
    const previousDetails =
      typeof approval.details === 'object' && approval.details !== null
        ? (approval.details as Record<string, unknown>)
        : {};

    const existingHistory = Array.isArray(previousDetails.directorActionHistory)
      ? (previousDetails.directorActionHistory as DirectorActionHistoryItem[])
      : [];

    const newHistoryItem: DirectorActionHistoryItem = {
      action: data.status,
      note: data.notes,
      approverId: data.approverId,
      actedAt: new Date().toISOString(),
      previousStatus: approval.status,
    };

    const updatedApproval = await super.update(id, {
      status: data.status,
      notes: data.notes,
      details: {
        ...previousDetails,
        directorActionHistory: [...existingHistory, newHistoryItem],
      },
    });

    const hasValidEntityId =
      typeof approval.entityId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(approval.entityId);

    if (!hasValidEntityId) {
      return updatedApproval;
    }

    // Xử lý logic nghiệp vụ khi Giám đốc phê duyệt/từ chối
    if (approval.type === 'Recruitment') {
      if (data.status === 'Approved') {
        await this.planRepository.update(approval.entityId, {
          status: RecruitmentPlanStatus.PLAN_ACTIVE,
          rejectionReason: undefined,
          approvedBy: data.approverId,
          approvedAt: new Date(),
        });
      } else if (data.status === 'Rejected') {
        await this.planRepository.update(approval.entityId, {
          status: RecruitmentPlanStatus.PLAN_REJECTED,
          rejectionReason: data.notes,
          approvedBy: undefined,
          approvedAt: undefined,
        });
      } else if (data.status === 'Adjusting') {
        await this.planRepository.update(approval.entityId, {
          status: RecruitmentPlanStatus.PLAN_PENDING_APPROVAL,
          rejectionReason: data.notes,
          approvedBy: undefined,
          approvedAt: undefined,
        });
      }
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
