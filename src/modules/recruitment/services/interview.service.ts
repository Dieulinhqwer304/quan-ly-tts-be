import { Injectable } from '@nestjs/common';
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
    const interview = await super.create(dto);

    // Automatically update candidate status when interview is scheduled
    if (dto.candidateId) {
      await this.candidateService.updateStatus(dto.candidateId, CandidateStatus.INTERVIEW_SCHEDULED);
    }

    return interview;
  }
}
