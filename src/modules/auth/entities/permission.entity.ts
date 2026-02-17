import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('permissions')
export class Permission extends BaseEntity {
  @Column({ unique: true })
  name: string; // recruitment.plan.create, etc.

  @Column({ name: 'display_name' })
  displayName: string;

  @Column()
  module: string; // recruitment, training, evaluation, admin

  @Column({ type: 'text', nullable: true })
  description: string;
}
