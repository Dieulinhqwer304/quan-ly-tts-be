import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { MentorRequest } from '../entities/mentor-request.entity';

@Injectable()
export class MentorRequestService extends BaseService<MentorRequest> {
  constructor(
    @InjectRepository(MentorRequest)
    private readonly mentorRequestRepository: Repository<MentorRequest>,
  ) {
    super(mentorRequestRepository);
  }
}
