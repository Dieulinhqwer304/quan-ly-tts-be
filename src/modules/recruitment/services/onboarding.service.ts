import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../../common/services/base.service';
import { Onboarding } from '../entities/onboarding.entity';

@Injectable()
export class OnboardingService extends BaseService<Onboarding> {
  constructor(
    @InjectRepository(Onboarding)
    private readonly onboardingRepository: Repository<Onboarding>,
  ) {
    super(onboardingRepository);
  }
}
