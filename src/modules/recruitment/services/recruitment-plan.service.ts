import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { RecruitmentPlan } from '../entities/recruitment-plan.entity';

@Injectable()
export class RecruitmentPlanService extends BaseService<RecruitmentPlan> {
  constructor(
    @InjectRepository(RecruitmentPlan)
    private readonly recruitmentPlanRepository: Repository<RecruitmentPlan>,
  ) {
    super(recruitmentPlanRepository);
  }
}
