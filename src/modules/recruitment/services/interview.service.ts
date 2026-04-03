import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { CandidateStatus, InterviewStatus, MailDeliveryStatus } from '../../../common/constants/status.enum';
import { Interview } from '../entities/interview.entity';
import { CandidateService } from './candidate.service';
import { JobPosition } from '../entities/job-position.entity';
import { CreateBatchInterviewDto, CreateInterviewDto, InterviewListQueryDto, UpdateInterviewDto } from '../dto/interview.dto';

type InterviewScheduleItem = {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string | null;
  jobId: string;
  jobTitle: string;
  title: string;
  interviewerId: string | null;
  interviewerName: string | null;
  interviewDate: string | null;
  interviewTime: string | null;
  scheduledAt: string | null;
  calendarStart: string | null;
  calendarEnd: string | null;
  durationMinutes: number;
  format: string;
  location: string | null;
  notes: string | null;
  status: InterviewStatus;
  result: string | null;
  feedback: string | null;
  invitationMailStatus: MailDeliveryStatus;
  invitationSentAt: Date | null;
  invitationMailError: string | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class InterviewService extends BaseService<Interview> {
  constructor(
    @InjectRepository(Interview)
    private readonly interviewRepository: Repository<Interview>,
    @InjectRepository(JobPosition)
    private readonly jobPositionRepository: Repository<JobPosition>,
    private readonly candidateService: CandidateService,
  ) {
    super(interviewRepository);
  }

  async create(dto: CreateInterviewDto): Promise<Interview> {
    await this.validateScheduleTarget(dto.candidateId, dto.jobId);
    this.assertInterviewDateNotInPast(dto.interviewDate);

    const interview = await super.create({
      ...dto,
      interviewDate: this.toDateObject(dto.interviewDate),
      interviewTime: this.normalizeTime(dto.interviewTime),
      invitationMailStatus: MailDeliveryStatus.PENDING,
      invitationMailError: null,
      invitationSentAt: null,
      status: InterviewStatus.SCHEDULED,
    } as Partial<Interview>);

    await this.syncCandidateStatus(interview);
    return this.findOne(interview.id, { relations: ['candidate', 'job', 'interviewer'] });
  }

  async update(id: string, dto: UpdateInterviewDto): Promise<Interview> {
    const currentInterview = await this.findOne(id);
    const candidateId = dto.candidateId ?? currentInterview.candidateId;
    const jobId = dto.jobId ?? currentInterview.jobId;
    const interviewDate = dto.interviewDate ?? this.toDateOnly(currentInterview.interviewDate);
    const scheduleChanged = Boolean(
      dto.interviewDate
      || dto.interviewTime
      || dto.durationMinutes !== undefined
      || dto.format
      || dto.location
      || dto.notes,
    );

    await this.validateScheduleTarget(candidateId, jobId);
    if (interviewDate) {
      this.assertInterviewDateNotInPast(interviewDate);
    }

    const updatedInterview = await super.update(id, {
      ...dto,
      interviewDate: dto.interviewDate ? this.toDateObject(dto.interviewDate) : undefined,
      interviewTime: dto.interviewTime ? this.normalizeTime(dto.interviewTime) : undefined,
      status: dto.status ?? (scheduleChanged ? InterviewStatus.RESCHEDULED : currentInterview.status),
      invitationMailStatus: scheduleChanged ? MailDeliveryStatus.PENDING : undefined,
      invitationMailError: scheduleChanged ? null : undefined,
      invitationSentAt: scheduleChanged ? null : undefined,
    } as Partial<Interview>);

    await this.syncCandidateStatus(updatedInterview);
    return this.findOne(updatedInterview.id, { relations: ['candidate', 'job', 'interviewer'] });
  }

  /**
   * Tạo hàng loạt lịch phỏng vấn, tự tính giờ cho mỗi ứng viên
   * startTime: "13:00", intervalMinutes: 30
   * → candidate 0: 13:00, candidate 1: 13:30, candidate 2: 14:00...
   */
  async createBatch(
    dto: CreateBatchInterviewDto,
  ): Promise<{ interviews: Interview[]; schedule: Array<{ candidateId: string; time: string }> }> {
    this.assertInterviewDateNotInPast(dto.interviewDate);

    const [startHour, startMinute] = this.normalizeTime(dto.startTime)
      .split(':')
      .map((value) => Number(value));
    const interviews: Interview[] = [];
    const schedule: Array<{ candidateId: string; time: string }> = [];

    for (let index = 0; index < dto.candidateIds.length; index += 1) {
      const totalMinutes = startHour * 60 + startMinute + index * dto.intervalMinutes;
      const hour = Math.floor(totalMinutes / 60);
      const minute = totalMinutes % 60;
      const interviewTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      const interview = await this.create({
        candidateId: dto.candidateIds[index],
        jobId: dto.jobId,
        interviewDate: dto.interviewDate,
        interviewTime,
        durationMinutes: dto.durationMinutes ?? dto.intervalMinutes,
        format: dto.format,
        location: dto.location,
        notes: dto.notes,
      });

      interviews.push(interview);
      schedule.push({ candidateId: dto.candidateIds[index], time: interviewTime });
    }

    return { interviews, schedule };
  }

  async findScheduleList(query: InterviewListQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 200;
    const queryBuilder = this.interviewRepository
      .createQueryBuilder('interview')
      .leftJoinAndSelect('interview.candidate', 'candidate')
      .leftJoinAndSelect('interview.job', 'job')
      .leftJoinAndSelect('interview.interviewer', 'interviewer');

    this.applyScheduleFilters(queryBuilder, query);

    queryBuilder
      .orderBy('interview.interviewDate', 'ASC')
      .addOrderBy('interview.interviewTime', 'ASC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [interviews, totalRows] = await queryBuilder.getManyAndCount();
    const hits = interviews.map((interview) => this.mapScheduleItem(interview));

    return {
      hits,
      pagination: {
        page,
        pageSize,
        totalRows,
        totalPages: Math.max(1, Math.ceil(totalRows / pageSize)),
      },
    };
  }

  async getInvitationTargets(interviewIds: string[]): Promise<Interview[]> {
    const interviews = await this.interviewRepository.find({
      where: { id: In(interviewIds) },
      relations: ['candidate', 'job', 'interviewer'],
      order: { interviewDate: 'ASC', interviewTime: 'ASC' },
    });

    if (interviews.length !== interviewIds.length) {
      const existingIds = new Set(interviews.map((item) => item.id));
      const missingIds = interviewIds.filter((id) => !existingIds.has(id));
      throw new NotFoundException(`Interview not found: ${missingIds.join(', ')}`);
    }

    const interviewMap = new Map(interviews.map((item) => [item.id, item]));
    return interviewIds.map((id) => interviewMap.get(id)!).filter(Boolean);
  }

  async updateInvitationDeliveryStatus(
    interviewId: string,
    input: { status: MailDeliveryStatus; error?: string | null; sentAt?: Date | null },
  ): Promise<void> {
    const payload: Partial<Interview> = {
      invitationMailStatus: input.status,
    };

    if (Object.prototype.hasOwnProperty.call(input, 'error')) {
      payload.invitationMailError = input.error ?? null;
    }

    if (Object.prototype.hasOwnProperty.call(input, 'sentAt')) {
      payload.invitationSentAt = input.sentAt ?? null;
    }

    await this.interviewRepository.update(
      { id: interviewId },
      payload,
    );
  }

  mapScheduleItem(interview: Interview): InterviewScheduleItem {
    const interviewDate = this.toDateOnly(interview.interviewDate);
    const interviewTime = this.toDisplayTime(interview.interviewTime);
    const scheduledAt = interviewDate && interviewTime ? `${interviewDate} ${interviewTime}` : null;
    const calendarStart = this.toCalendarDateTime(interviewDate, interviewTime);
    const calendarEnd = this.toCalendarEndDateTime(interviewDate, interviewTime, interview.durationMinutes);

    return {
      id: interview.id,
      candidateId: interview.candidateId,
      candidateName: interview.candidate?.fullName ?? 'N/A',
      candidateEmail: interview.candidate?.email ?? '',
      candidatePhone: interview.candidate?.phone ?? null,
      jobId: interview.jobId,
      jobTitle: interview.job?.title ?? 'N/A',
      title: interview.candidate?.fullName ?? interview.job?.title ?? 'Interview',
      interviewerId: interview.interviewerId ?? null,
      interviewerName: interview.interviewer?.fullName ?? null,
      interviewDate,
      interviewTime,
      scheduledAt,
      calendarStart,
      calendarEnd,
      durationMinutes: interview.durationMinutes,
      format: interview.format,
      location: interview.location ?? null,
      notes: interview.notes ?? null,
      status: interview.status,
      result: interview.result ?? null,
      feedback: interview.feedback ?? null,
      invitationMailStatus: interview.invitationMailStatus ?? MailDeliveryStatus.PENDING,
      invitationSentAt: interview.invitationSentAt ?? null,
      invitationMailError: interview.invitationMailError ?? null,
      createdAt: interview.createdAt,
      updatedAt: interview.updatedAt,
    };
  }

  private applyScheduleFilters(queryBuilder: SelectQueryBuilder<Interview>, query: InterviewListQueryDto): void {
    if (query.candidateId) {
      queryBuilder.andWhere('interview.candidateId = :candidateId', { candidateId: query.candidateId });
    }

    if (query.jobId) {
      queryBuilder.andWhere('interview.jobId = :jobId', { jobId: query.jobId });
    }

    if (query.status) {
      queryBuilder.andWhere('interview.status = :status', { status: query.status });
    }

    if (query.invitationMailStatus) {
      queryBuilder.andWhere('interview.invitationMailStatus = :invitationMailStatus', {
        invitationMailStatus: query.invitationMailStatus,
      });
    }

    if (query.dateFrom) {
      queryBuilder.andWhere('interview.interviewDate >= :dateFrom', { dateFrom: query.dateFrom });
    }

    if (query.dateTo) {
      queryBuilder.andWhere('interview.interviewDate <= :dateTo', { dateTo: query.dateTo });
    }

    const keyword = query.q?.trim();
    if (keyword) {
      queryBuilder.andWhere(
        '(candidate.fullName ILIKE :keyword OR candidate.email ILIKE :keyword OR job.title ILIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }
  }

  private async validateScheduleTarget(candidateId: string, jobId: string): Promise<void> {
    const [candidate, job] = await Promise.all([
      this.candidateService.findOne(candidateId),
      this.jobPositionRepository.findOne({ where: { id: jobId } }),
    ]);

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (candidate.jobId !== jobId) {
      throw new BadRequestException('Candidate does not belong to the selected job');
    }
  }

  private async syncCandidateStatus(interview: Interview): Promise<void> {
    const result = String(interview.result || '').trim().toLowerCase();

    if (result === 'passed') {
      await this.candidateService.updateStatus(interview.candidateId, CandidateStatus.PASSED_INTERVIEW);
      return;
    }

    if (result === 'failed' || result === 'rejected') {
      await this.candidateService.updateStatus(interview.candidateId, CandidateStatus.REJECTED_INTERVIEW);
      return;
    }

    if (interview.status === InterviewStatus.CANCELLED) {
      return;
    }

    await this.candidateService.updateStatus(interview.candidateId, CandidateStatus.INTERVIEW_SCHEDULED);
  }

  private assertInterviewDateNotInPast(interviewDate: string | Date): void {
    const normalizedDate = this.toDateOnly(interviewDate);
    if (!normalizedDate) {
      throw new BadRequestException('Interview date is required');
    }

    const today = new Date();
    const todayAtStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const scheduleDate = new Date(`${normalizedDate}T00:00:00`);

    if (Number.isNaN(scheduleDate.getTime())) {
      throw new BadRequestException('Interview date is invalid');
    }

    if (scheduleDate < todayAtStart) {
      throw new BadRequestException('Interview date cannot be in the past');
    }
  }

  private normalizeTime(value: string): string {
    const normalized = String(value || '').trim();
    const match = normalized.match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);

    if (!match) {
      throw new BadRequestException('Interview time must use HH:mm format');
    }

    return `${match[1]}:${match[2]}`;
  }

  private toDisplayTime(value?: string | null): string | null {
    if (!value) {
      return null;
    }

    const normalized = String(value).trim();
    const match = normalized.match(/^([01]\d|2[0-3]):([0-5]\d)/);
    if (!match) {
      return normalized;
    }

    return `${match[1]}:${match[2]}`;
  }

  private toDateOnly(value?: string | Date | null): string | null {
    if (!value) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return trimmed;
      }

      const parsed = new Date(trimmed);
      if (Number.isNaN(parsed.getTime())) {
        return null;
      }

      return parsed.toISOString().slice(0, 10);
    }

    if (Number.isNaN(value.getTime())) {
      return null;
    }

    return value.toISOString().slice(0, 10);
  }

  private toDateObject(value: string): Date {
    const normalizedDate = this.toDateOnly(value);
    if (!normalizedDate) {
      throw new BadRequestException('Interview date is invalid');
    }

    return new Date(`${normalizedDate}T00:00:00`);
  }

  private toCalendarDateTime(date: string | null, time: string | null): string | null {
    if (!date || !time) {
      return null;
    }

    return `${date}T${time}:00`;
  }

  private toCalendarEndDateTime(date: string | null, time: string | null, durationMinutes: number): string | null {
    if (!date || !time) {
      return null;
    }

    const startAt = new Date(`${date}T${time}:00`);
    if (Number.isNaN(startAt.getTime())) {
      return null;
    }

    startAt.setMinutes(startAt.getMinutes() + (durationMinutes || 0));
    const year = startAt.getFullYear();
    const month = String(startAt.getMonth() + 1).padStart(2, '0');
    const day = String(startAt.getDate()).padStart(2, '0');
    const hours = String(startAt.getHours()).padStart(2, '0');
    const minutes = String(startAt.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:00`;
  }
}
