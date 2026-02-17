import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../auth/entities/user.entity';
import { Intern } from '../../training/entities/intern.entity';

@Entity('evaluations')
export class Evaluation extends BaseEntity {
  @ManyToOne(() => Intern, (intern) => intern.evaluations)
  @JoinColumn({ name: 'intern_id' })
  intern: Intern;

  @Column({ name: 'intern_id' })
  internId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'mentor_id' })
  mentor: User;

  @Column({ name: 'mentor_id' })
  mentorId: string;

  @Column()
  type: string; // phase1, phase2, final

  @Column({ name: 'evaluation_date', type: 'date', default: () => 'CURRENT_DATE' })
  evaluationDate: Date;

  @Column({ name: 'technical_score', nullable: true })
  technicalScore: number;

  @Column({ name: 'attitude_score', nullable: true })
  attitudeScore: number;

  @Column({ name: 'teamwork_score', nullable: true })
  teamworkScore: number;

  @Column({ name: 'progress_score', nullable: true })
  progressScore: number;

  @Column({ name: 'overall_score', nullable: true })
  overallScore: number;

  @Column({ type: 'text', nullable: true })
  strengths: string;

  @Column({ type: 'text', nullable: true })
  weaknesses: string;

  @Column({ type: 'text', nullable: true })
  feedback: string;

  @Column({ nullable: true })
  decision: string; // propose_hire, extend_internship, end_program

  @Column({ name: 'decision_reason', type: 'text', nullable: true })
  decisionReason: string;

  @Column({ default: 'completed' })
  status: string; // draft, completed
}
