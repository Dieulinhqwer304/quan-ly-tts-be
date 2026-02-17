import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Interview } from '../entities/interview.entity';

@Injectable()
export class InterviewService extends BaseService<Interview> {
  constructor(
    @InjectRepository(Interview)
    private readonly interviewRepository: Repository<Interview>,
  ) {
    super(interviewRepository);
  }
}
