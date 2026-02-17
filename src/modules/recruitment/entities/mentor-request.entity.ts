import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../auth/entities/user.entity';
import { MentorRequestStatus } from '../../../common/constants/status.enum';

@Entity('mentor_requests')
export class MentorRequest extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'mentor_id' })
  mentor: User;

  @Column({ name: 'mentor_id' })
  mentorId: string;

  @Column()
  title: string;

  @Column()
  department: string;

  @Column()
  position: string;

  @Column()
  quantity: number;

  @Column({ name: 'required_skills', type: 'text', nullable: true })
  requiredSkills: string;

  @Column({ name: 'expected_start_date', type: 'date', nullable: true })
  expectedStartDate: Date;

  @Column({ default: 'medium' })
  priority: string; // low, medium, high

  @Column({
    type: 'enum',
    enum: MentorRequestStatus,
    default: MentorRequestStatus.PENDING,
  })
  status: MentorRequestStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;
}
