import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../auth/entities/user.entity';
import { OnboardingStatus } from '../../../common/constants/status.enum';
import { Candidate } from './candidate.entity';
import { OnboardingStep } from './onboarding-step.entity';

@Entity('onboarding')
export class Onboarding extends BaseEntity {
  @ManyToOne(() => Candidate)
  @JoinColumn({ name: 'candidate_id' })
  candidate: Candidate;

  @Column({ name: 'candidate_id' })
  candidateId: string;

  @Column({ name: 'intern_id', nullable: true })
  internId: string; // Sẽ liên kết sau khi convert

  @Column()
  track: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'mentor_id' })
  mentor: User;

  @Column({ name: 'mentor_id' })
  mentorId: string;

  @Column()
  department: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'current_step', default: 0 })
  currentStep: number;

  @Column({
    type: 'enum',
    enum: OnboardingStatus,
    default: OnboardingStatus.IN_PROGRESS,
  })
  status: OnboardingStatus;

  @Column({ name: 'completed_at', nullable: true })
  completedAt: Date;

  @OneToMany(() => OnboardingStep, (step) => step.onboarding)
  steps: OnboardingStep[];
}
