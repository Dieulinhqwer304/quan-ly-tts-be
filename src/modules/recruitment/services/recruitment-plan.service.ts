import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, QueryFailedError, Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { RecruitmentPlan } from '../entities/recruitment-plan.entity';
import { RecruitmentPlanStatus } from '../../../common/constants/status.enum';
import { Approval } from '../../system/entities/approval.entity';
import { JobPosition } from '../entities/job-position.entity';

type RecruitmentPlanExtraPayload = {
  positions?: any[];
  jobPositions?: any[];
  priority?: 'High' | 'Normal' | 'Low';
  hr?: string;
};

type RecruitmentPlanPositionSnapshot = {
  title: string;
  department?: string;
  count: number;
  requiredQuantity: number;
  description?: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  salaryRange?: string;
  deadline?: string;
  level?: string;
};

type ExtractedPositionsPayload = {
  rawPositions: Array<Record<string, unknown>>;
  provided: boolean;
};

@Injectable()
export class RecruitmentPlanService extends BaseService<RecruitmentPlan> {
  private static readonly JOB_CODE_UNIQUE_CONSTRAINT = 'UQ_63cb5feb8df11985f3a9adafc6f';
  private static readonly MAX_RETRIES = 5;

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

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async getLatestJobCodeIndex(): Promise<number> {
    const raw = await this.jobPositionRepository
      .createQueryBuilder('job')
      .withDeleted()
      .select('COALESCE(MAX(CAST(SUBSTRING(job.code FROM 5) AS INTEGER)), 0)', 'maxCode')
      .where("job.code ~ '^JOB-[0-9]+$'")
      .getRawOne<{ maxCode: string }>();

    return Number(raw?.maxCode ?? 0);
  }

  private isJobCodeUniqueViolation(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) {
      return false;
    }

    const pgError = error as QueryFailedError & {
      code?: string;
      constraint?: string;
      driverError?: { code?: string; constraint?: string };
    };

    const code = pgError.driverError?.code ?? pgError.code;
    const constraint = pgError.driverError?.constraint ?? pgError.constraint;

    return code === '23505' && constraint === RecruitmentPlanService.JOB_CODE_UNIQUE_CONSTRAINT;
  }

  private trimOptionalString(value: unknown): string | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed || undefined;
  }

  private normalizeDateValue(value: unknown): string | undefined {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return value.toISOString().slice(0, 10);
    }

    if (typeof value !== 'string') {
      return undefined;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }

    const parsedDate = new Date(trimmed);
    if (Number.isNaN(parsedDate.getTime())) {
      return undefined;
    }

    return parsedDate.toISOString().slice(0, 10);
  }

  private toDateValue(value?: string): Date | undefined {
    if (!value) {
      return undefined;
    }

    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
      return undefined;
    }

    return parsedDate;
  }

  private extractPositionsPayload(
    payload?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ): ExtractedPositionsPayload {
    if (!payload) {
      return { rawPositions: [], provided: false };
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'positions')) {
      return {
        rawPositions: Array.isArray(payload.positions) ? (payload.positions as Array<Record<string, unknown>>) : [],
        provided: true,
      };
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'jobPositions')) {
      return {
        rawPositions: Array.isArray(payload.jobPositions)
          ? (payload.jobPositions as Array<Record<string, unknown>>)
          : [],
        provided: true,
      };
    }

    return { rawPositions: [], provided: false };
  }

  private extractPositionsFromApprovalDetails(details: Record<string, unknown>): Array<Record<string, unknown>> {
    if (Array.isArray(details.positions)) {
      return details.positions as Array<Record<string, unknown>>;
    }

    if (Array.isArray(details.jobPositions)) {
      return details.jobPositions as Array<Record<string, unknown>>;
    }

    return [];
  }

  private normalizePositions(raw: Array<Record<string, unknown>> = []): RecruitmentPlanPositionSnapshot[] {
    return raw
      .map((item) => {
        const title = this.trimOptionalString(item.title) || '';
        const department = this.trimOptionalString(item.department);
        const rawCount = item.count ?? item.requiredQuantity ?? item.targetCount;
        const countNumber = typeof rawCount === 'number' ? rawCount : Number(rawCount);
        const count = Number.isFinite(countNumber) ? Math.max(0, countNumber) : 0;

        const description = this.trimOptionalString(item.description);
        const requirements = this.trimOptionalString(item.requirements);
        const benefits = this.trimOptionalString(item.benefits);
        const location = this.trimOptionalString(item.location);
        const salaryRange = this.trimOptionalString(item.salaryRange ?? item.salary);
        const deadline = this.normalizeDateValue(item.deadline);
        const level = this.trimOptionalString(item.level);

        return {
          title,
          department,
          count,
          requiredQuantity: count,
          description,
          requirements,
          benefits,
          location,
          salaryRange,
          deadline,
          level,
        };
      })
      .filter((item) => item.title && item.count > 0);
  }

  private mapJobPositionToSnapshot(job: JobPosition): RecruitmentPlanPositionSnapshot {
    const count = job.requiredQuantity || 0;

    return {
      title: job.title,
      department: job.department,
      count,
      requiredQuantity: count,
      description: job.description || undefined,
      requirements: job.requirements || undefined,
      benefits: job.benefits || undefined,
      location: job.location || undefined,
      salaryRange: job.salaryRange || undefined,
      deadline: this.normalizeDateValue(job.deadline),
    };
  }

  private async getLatestRecruitmentApproval(planId: string): Promise<Approval | null> {
    return this.approvalRepository.findOne({
      where: {
        type: 'Recruitment',
        entityId: planId,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  private async getPlannedPositionsFromLatestApproval(planId: string): Promise<RecruitmentPlanPositionSnapshot[]> {
    const latestApproval = await this.getLatestRecruitmentApproval(planId);

    const rawDetails =
      typeof latestApproval?.details === 'object' && latestApproval.details !== null
        ? (latestApproval.details as Record<string, unknown>)
        : {};

    return this.normalizePositions(this.extractPositionsFromApprovalDetails(rawDetails));
  }

  async getPositionsForPlan(
    planId: string,
    jobPositions: JobPosition[] = [],
  ): Promise<RecruitmentPlanPositionSnapshot[]> {
    if (jobPositions.length > 0) {
      return jobPositions.map((job) => this.mapJobPositionToSnapshot(job));
    }

    return this.getPlannedPositionsFromLatestApproval(planId);
  }

  private async generateJobCodes(amount: number): Promise<string[]> {
    if (amount <= 0) return [];

    const latestJobCodeIndex = await this.getLatestJobCodeIndex();
    const startIndex = latestJobCodeIndex + 1;

    return Array.from({ length: amount }, (_, i) => `JOB-${(startIndex + i).toString().padStart(3, '0')}`);
  }

  private async syncPlanJobPositions(
    plan: RecruitmentPlan,
    payload?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ): Promise<void> {
    if (plan.status !== RecruitmentPlanStatus.PLAN_ACTIVE) {
      return;
    }

    const existingPositions = await this.jobPositionRepository.count({
      where: { recruitmentPlanId: plan.id },
    });
    if (existingPositions > 0) {
      return;
    }

    const { rawPositions, provided } = this.extractPositionsPayload(payload);
    let normalizedPositions = this.normalizePositions(rawPositions);
    if (!provided && normalizedPositions.length === 0) {
      normalizedPositions = await this.getPlannedPositionsFromLatestApproval(plan.id);
    }
    if (normalizedPositions.length === 0) return;

    for (let attempt = 0; attempt < RecruitmentPlanService.MAX_RETRIES; attempt += 1) {
      const generatedCodes = await this.generateJobCodes(normalizedPositions.length);

      const mappedPositions: DeepPartial<JobPosition>[] = normalizedPositions.map((item, index) => ({
        code: generatedCodes[index],
        title: item.title,
        recruitmentPlanId: plan.id,
        department: item.department || plan.department,
        requiredQuantity: item.count,
        description: item.description || plan.description,
        requirements: item.requirements,
        benefits: item.benefits,
        location: item.location,
        salaryRange: item.salaryRange,
        deadline: this.toDateValue(item.deadline),
      }));

      try {
        await this.jobPositionRepository.save(this.jobPositionRepository.create(mappedPositions));
        return;
      } catch (error) {
        const isLastAttempt = attempt === RecruitmentPlanService.MAX_RETRIES - 1;
        if (!this.isJobCodeUniqueViolation(error) || isLastAttempt) {
          throw error;
        }

        await this.sleep(25 + Math.floor(Math.random() * 25));
      }
    }

    throw new ConflictException('Duplicate job code detected while syncing plan job positions. Please retry.');
  }

  private async upsertRecruitmentApproval(
    plan: RecruitmentPlan,
    payload?: DeepPartial<RecruitmentPlan> & RecruitmentPlanExtraPayload,
  ) {
    const latestApproval = await this.getLatestRecruitmentApproval(plan.id);
    const { rawPositions, provided } = this.extractPositionsPayload(payload);
    const incomingPositions = this.normalizePositions(rawPositions);
    const existingDetails =
      typeof latestApproval?.details === 'object' && latestApproval.details !== null
        ? (latestApproval.details as Record<string, unknown>)
        : {};
    const preservedRawPositions = this.extractPositionsFromApprovalDetails(existingDetails);
    const positions = provided ? incomingPositions : this.normalizePositions(preservedRawPositions);
    const totalPositions = positions.reduce((sum, item) => sum + item.count, 0);

    const priority =
      payload?.priority && ['High', 'Normal', 'Low'].includes(payload.priority) ? payload.priority : 'Normal';

    const details = {
      totalPositions,
      expectedStart: plan.startDate,
      positions,
      justification: payload?.description || plan.description || undefined,
    };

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
      const directorActionHistory = Array.isArray(existingDetails.directorActionHistory)
        ? existingDetails.directorActionHistory
        : [];

      Object.assign(latestApproval, approvalData);
      latestApproval.details = {
        ...(approvalData.details as Record<string, unknown>),
        directorActionHistory,
      };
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
      status: RecruitmentPlanStatus.PLAN_DRAFT,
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

    if (data.status === RecruitmentPlanStatus.PLAN_REJECTED) {
      throw new BadRequestException('Không thể chuyển trạng thái sang Rejected tại màn hình chỉnh sửa kế hoạch');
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

  async backfillActivePlansMissingJobPositions(): Promise<void> {
    const activePlans = await this.recruitmentPlanRepository.find({
      where: {
        status: RecruitmentPlanStatus.PLAN_ACTIVE,
      },
    });

    for (const plan of activePlans) {
      await this.syncPlanJobPositions(plan);
    }
  }
}
