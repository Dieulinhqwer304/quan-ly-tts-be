import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MentorRequest } from './entities/mentor-request.entity';
import { RecruitmentPlan } from './entities/recruitment-plan.entity';
import { JobPosition } from './entities/job-position.entity';
import { Candidate } from './entities/candidate.entity';
import { Interview } from './entities/interview.entity';
import { Onboarding } from './entities/onboarding.entity';
import { OnboardingStep } from './entities/onboarding-step.entity';
import { Role } from '../auth/entities/role.entity';

import { MentorRequestController } from './controllers/mentor-request.controller';
import { RecruitmentPlanController } from './controllers/recruitment-plan.controller';
import { JobPositionController } from './controllers/job-position.controller';
import { CandidateController } from './controllers/candidate.controller';
import { InterviewController } from './controllers/interview.controller';
import { OnboardingController } from './controllers/onboarding.controller';
import { OnboardingStepController } from './controllers/onboarding-step.controller';
import { RecruitmentMailController } from './controllers/recruitment-mail.controller';

import { MentorRequestService } from './services/mentor-request.service';
import { RecruitmentPlanService } from './services/recruitment-plan.service';
import { JobPositionService } from './services/job-position.service';
import { CandidateService } from './services/candidate.service';
import { InterviewService } from './services/interview.service';
import { OnboardingService } from './services/onboarding.service';
import { OnboardingStepService } from './services/onboarding-step.service';
import { BatchMailService } from './services/batch-mail.service';

import { AuthModule } from '../auth/auth.module';
import { TrainingModule } from '../training/training.module';
import { SystemModule } from '../system/system.module';
import { forwardRef } from '@nestjs/common';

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
      Role,
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => TrainingModule),
    SystemModule,
  ],
  controllers: [
    MentorRequestController,
    RecruitmentPlanController,
    JobPositionController,
    CandidateController,
    InterviewController,
    OnboardingController,
    OnboardingStepController,
    RecruitmentMailController,
  ],
  providers: [
    MentorRequestService,
    RecruitmentPlanService,
    JobPositionService,
    CandidateService,
    InterviewService,
    OnboardingService,
    OnboardingStepService,
    BatchMailService,
  ],
  exports: [
    MentorRequestService,
    RecruitmentPlanService,
    JobPositionService,
    CandidateService,
    InterviewService,
    OnboardingService,
    OnboardingStepService,
    BatchMailService,
    TypeOrmModule,
  ],
})
export class RecruitmentModule {}
