import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MentorRequest } from './entities/mentor-request.entity';
import { RecruitmentPlan } from './entities/recruitment-plan.entity';
import { JobPosition } from './entities/job-position.entity';
import { Candidate } from './entities/candidate.entity';
import { Interview } from './entities/interview.entity';
import { Onboarding } from './entities/onboarding.entity';
import { OnboardingStep } from './entities/onboarding-step.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MentorRequest,
      RecruitmentPlan,
      JobPosition,
      Candidate,
      Interview,
      Onboarding,
      OnboardingStep,
    ]),
  ],
  controllers: [],
  providers: [],
  exports: [TypeOrmModule],
})
export class RecruitmentModule {}
