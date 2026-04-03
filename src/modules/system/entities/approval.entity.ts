import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('approvals')
export class Approval extends BaseEntity {
  @Column()
  type: 'Conversion' | 'Recruitment';

  @Column()
  entityId: string; // ID cá»§a RecruitmentPlan hoáº·c Candidate

  @Column()
  name: string; // TÃªn hiá»ƒn thá»‹ (vÃ­ dá»¥: tÃªn á»©ng viÃªn hoáº·c tÃªn káº¿ hoáº¡ch)

  @Column()
  title: string;

  @Column({ nullable: true })
  currentRole: string;

  @Column({ nullable: true })
  proposedRole: string;

  @Column({ nullable: true })
  mentor: string;

  @Column({ nullable: true, type: 'float' })
  score: number;

  @Column({ nullable: true, type: 'decimal' })
  salary: number;

  @Column({ nullable: true, type: 'decimal' })
  budget: number;

  @Column({ nullable: true })
  department: string;

  @Column({ nullable: true })
  hr: string;

  @Column({ default: 'Normal' })
  priority: 'High' | 'Normal' | 'Low';

  @Column({ default: 'Pending' })
  status: 'Pending' | 'Approved' | 'Rejected' | 'Adjusting';

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'simple-json', nullable: true })
  details: any;
}

