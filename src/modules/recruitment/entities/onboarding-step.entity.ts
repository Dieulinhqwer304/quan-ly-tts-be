import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { OnboardingStepStatus } from '../../../common/constants/status.enum';
import { Onboarding } from './onboarding.entity';

@Entity('onboarding_steps')
export class OnboardingStep extends BaseEntity {
  @ManyToOne(() => Onboarding, (onboarding) => onboarding.steps)
  @JoinColumn({ name: 'onboarding_id' })
  onboarding: Onboarding;

  @Column({ name: 'onboarding_id' })
  onboardingId: string;

  @Column({ name: 'step_number' })
  stepNumber: number;

  @Column()
  title: string;

  @Column({
    type: 'enum',
    enum: OnboardingStepStatus,
    default: OnboardingStepStatus.WAIT,
  })
  status: OnboardingStepStatus;

  @Column({ name: 'completed_at', nullable: true })
  completedAt: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;
}
