import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { RecruitmentPlan } from '../entities/recruitment-plan.entity';
import { RecruitmentPlanStatus } from '../../../common/constants/status.enum';
import { Approval } from '../../system/entities/approval.entity';
import { JobPosition } from '../entities/job-position.entity';

type RecruitmentPlanExtraPayload = {
  positions?: Array<Record<string, unknown>>;
  jobPositions?: Array<Record<string, unknown>>;
  priority?: 'High' | 'Normal' | 'Low';
  hr?: string;
};

@Injectable()
export class RecruitmentPlanService extends BaseService<RecruitmentPlan> {
  constructor(
    @InjectRepository(RecruitmentPlan)
    private readonly recruitmentPlanRepository: Repository<RecruitmentPlan>,
    @InjectRepository(Approval)
    private readonly approvalRepository: Repository<Approval>,
    @InjectRepository(JobPosition)
    private readonly jobPositionRepository: Repository<JobPosition>,
  ) {
    super(recruitmentPlanRepository);
  }

  private normalizePositions(raw: Array<Record<string, unknown>> = []) {
    return raw
      .map((item) => {
        const title = typeof item.title === 'string' ? item.title.trim() : '';

        const rawCount = item.count ?? item.requiredQuantity;
        const countNumber = typeof rawCount === 'number' ? rawCount : Number(rawCount);
        const count = Number.isFinite(countNumber) ? Math.max(0, countNumber) : 0;

        const requirements = typeof item.requirements === 'string' ? item.requirements : undefined;
        const level = typeof item.level === 'string' ? item.level : undefined;

        return { title, count, requirements, level };
      })
      .filter((item) => item.title && item.count > 0);
  }

  private async generateJobCodes(amount: number): Promise<string[]> {
    if (amount <= 0) return [];

    const existingCount = await this.jobPositionRepository.count();
    const startIndex = existingCount + 1;

    return Array.from({ length: amount }, (_, i) => `JOB-${(startIndex + i).toString().padStart(3, '0')}`);
  }

  private async syncPlanJobPositions(
    plan: RecruitmentPlan,
    payload?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ): Promise<void> {
    const rawPositions = payload?.positions || payload?.jobPositions || [];
    const normalizedPositions = this.normalizePositions(rawPositions);

    if (normalizedPositions.length === 0) return;

    if (plan.status === RecruitmentPlanStatus.PLAN_ACTIVE || plan.status === RecruitmentPlanStatus.PLAN_CLOSED) {
      return;
    }

    await this.jobPositionRepository.delete({ recruitmentPlanId: plan.id });

    const generatedCodes = await this.generateJobCodes(normalizedPositions.length);

    const mappedPositions: DeepPartial<JobPosition>[] = normalizedPositions.map((item, index) => ({
      code: generatedCodes[index],
      title: item.title,
      recruitmentPlanId: plan.id,
      department: plan.department,
      requiredQuantity: item.count,
      description: plan.description,
      requirements: item.requirements,
    }));

    await this.jobPositionRepository.save(this.jobPositionRepository.create(mappedPositions));
  }

  private async upsertRecruitmentApproval(
    plan: RecruitmentPlan,
    payload?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ) {
    const rawPositions = payload?.positions || payload?.jobPositions || [];
    const positions = this.normalizePositions(rawPositions);
    const totalPositions = positions.reduce((sum, item) => sum + item.count, 0);

    const priority =
      payload?.priority && ['High', 'Normal', 'Low'].includes(payload.priority) ? payload.priority : 'Normal';

    const details = {
      totalPositions,
      expectedStart: plan.startDate,
      positions,
      justification: payload?.description || plan.description || undefined,
    };

    const latestApproval = await this.approvalRepository.findOne({
      where: {
        type: 'Recruitment',
        entityId: plan.id,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    const approvalData: DeepPartial<Approval> = {
      type: 'Recruitment',
      entityId: plan.id,
      name: plan.name,
      title: plan.batch || plan.name,
      department: plan.department,
      hr: payload?.hr,
      priority,
      status: 'Pending',
      notes: undefined,
      details,
    };

    if (latestApproval && latestApproval.status !== 'Approved') {
      Object.assign(latestApproval, approvalData);
      await this.approvalRepository.save(latestApproval);
      return;
    }

    const approval = this.approvalRepository.create(approvalData);
    await this.approvalRepository.save(approval);
  }

  async create(data: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload): Promise<RecruitmentPlan> {
    const { positions, jobPositions, ...planInput } = data;

    const planData: DeepPartial<RecruitmentPlan> = {
      ...planInput,
      status: RecruitmentPlanStatus.PLAN_PENDING_APPROVAL,
      approvedBy: undefined,
      approvedAt: undefined,
      rejectionReason: undefined,
    };

    const plan = await super.create(planData);
    await this.syncPlanJobPositions(plan, { ...planInput, positions, jobPositions });
    await this.upsertRecruitmentApproval(plan, data);

    return plan;
  }

  async update(id: string, data: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload): Promise<RecruitmentPlan> {
    const { positions, jobPositions, ...planInput } = data;

    if (data.status === RecruitmentPlanStatus.PLAN_ACTIVE || data.status === RecruitmentPlanStatus.PLAN_REJECTED) {
      throw new BadRequestException('Kế hoạch chỉ được Active/Rejected qua luồng phê duyệt của Director');
    }

    const plan = await super.update(id, planInput);
    await this.syncPlanJobPositions(plan, { ...planInput, positions, jobPositions });

    if (plan.status === RecruitmentPlanStatus.PLAN_PENDING_APPROVAL) {
      await this.upsertRecruitmentApproval(plan, data);
    }

    return plan;
  }

  async submitForApproval(
    id: string,
    data?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ): Promise<RecruitmentPlan> {
    const { positions, jobPositions, ...planInput } = data || {};

    const plan = await super.update(id, {
      ...planInput,
      status: RecruitmentPlanStatus.PLAN_PENDING_APPROVAL,
      approvedBy: undefined,
      approvedAt: undefined,
      rejectionReason: undefined,
    });

    await this.syncPlanJobPositions(plan, { ...planInput, positions, jobPositions });
    await this.upsertRecruitmentApproval(plan, { ...planInput, positions, jobPositions });

    return plan;
  }
}
