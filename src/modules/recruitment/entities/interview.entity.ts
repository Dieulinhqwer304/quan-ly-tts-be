import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../auth/entities/user.entity';
import { InterviewStatus, MailDeliveryStatus } from '../../../common/constants/status.enum';
import { Candidate } from './candidate.entity';
import { JobPosition } from './job-position.entity';

@Entity('interviews')
export class Interview extends BaseEntity {
  @ManyToOne(() => Candidate, (candidate) => candidate.interviews)
  @JoinColumn({ name: 'candidate_id' })
  candidate: Candidate;

  @Column({ name: 'candidate_id' })
  candidateId: string;

  @ManyToOne(() => JobPosition)
  @JoinColumn({ name: 'job_id' })
  job: JobPosition;

  @Column({ name: 'job_id' })
  jobId: string;

  @Column({ name: 'interview_date', type: 'date' })
  interviewDate: Date;

  @Column({ name: 'interview_time', type: 'time' })
  interviewTime: string;

  @Column({ name: 'duration_minutes', default: 45 })
  durationMinutes: number;

  @Column()
  format: string; // online, in_person

  @Column({ type: 'text', nullable: true })
  location: string | null;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'interviewer_id' })
  interviewer: User;

  @Column({ name: 'interviewer_id', type: 'varchar', nullable: true })
  interviewerId: string | null;

  @Column({
    type: 'simple-enum',
    enum: InterviewStatus,
    default: InterviewStatus.SCHEDULED,
  })
  status: InterviewStatus;

  @Column({ type: 'varchar', nullable: true })
  result: string | null; // passed, failed

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'text', nullable: true })
  feedback: string | null;

  @Column({
    name: 'invitation_mail_status',
    type: 'simple-enum',
    enum: MailDeliveryStatus,
    default: MailDeliveryStatus.PENDING,
  })
  invitationMailStatus: MailDeliveryStatus;

  @Column({ name: 'invitation_sent_at', type: Date, nullable: true })
  invitationSentAt: Date | null;

  @Column({ name: 'invitation_mail_error', type: 'text', nullable: true })
  invitationMailError: string | null;
}



