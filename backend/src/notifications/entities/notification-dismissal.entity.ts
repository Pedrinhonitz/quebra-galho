import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('notification_dismissals')
@Index(['userId', 'requestId'], { unique: true })
export class NotificationDismissal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  requestId: string;

  @CreateDateColumn()
  createdAt: Date;
}
