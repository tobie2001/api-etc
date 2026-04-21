import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';

export enum NotificationType {
  ORDER_STATUS = 'ORDER_STATUS',
}

@Entity('notifications')
@Index(['customerId', 'readAt'])
@Index(['customerId', 'createdAt'])
export class Notification {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ type: 'uuid' })
  customerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @ApiPropertyOptional()
  @Column({ type: 'uuid', nullable: true })
  orderId: string | null;

  @ApiProperty()
  @Column({ type: 'enum', enum: NotificationType, default: NotificationType.ORDER_STATUS })
  type: NotificationType;

  @ApiProperty()
  @Column({ type: 'varchar', length: 200 })
  title: string;

  @ApiProperty()
  @Column({ type: 'text' })
  body: string;

  @ApiPropertyOptional()
  @Column({ type: 'timestamp', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
