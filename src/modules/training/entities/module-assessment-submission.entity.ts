import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../auth/entities/user.entity';
import { Intern } from './intern.entity';
import { Module } from './module.entity';

@Entity('module_assessment_submissions')
@Index(['moduleId', 'internId'], { unique: true })
export class ModuleAssessmentSubmission extends BaseEntity {
  @ManyToOne(() => Module, (module) => module.assessmentSubmissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'module_id' })
  module: Module;

  @Column({ name: 'module_id' })
  moduleId: string;

  @ManyToOne(() => Intern, (intern) => intern.moduleAssessmentSubmissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'intern_id' })
  intern: Intern;

  @Column({ name: 'intern_id' })
  internId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User | null;

  @Column({ name: 'reviewer_id', type: 'varchar', nullable: true })
  reviewerId: string | null;

  @Column({ name: 'submission_file_url', type: 'varchar', nullable: true })
  submissionFileUrl: string | null;

  @Column({ name: 'submission_link_url', type: 'varchar', nullable: true })
  submissionLinkUrl: string | null;

  @Column({ name: 'submission_description', type: 'text', nullable: true })
  submissionDescription: string | null;

  @Column({ name: 'submitted_at', type: Date, nullable: true })
  submittedAt: Date | null;

  @Column({ name: 'mentor_feedback', type: 'text', nullable: true })
  mentorFeedback: string | null;

  @Column({ name: 'mentor_score', type: 'float', nullable: true })
  mentorScore: number | null;

  @Column({ name: 'reviewed_at', type: Date, nullable: true })
  reviewedAt: Date | null;
}
