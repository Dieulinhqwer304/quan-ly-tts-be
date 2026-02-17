import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { OnboardingStep } from '../entities/onboarding-step.entity';

@Injectable()
export class OnboardingStepService extends BaseService<OnboardingStep> {
  constructor(
    @InjectRepository(OnboardingStep)
    private readonly stepRepository: Repository<OnboardingStep>,
  ) {
    super(stepRepository);
  }
}
