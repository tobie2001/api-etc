import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';

@Entity('push_tokens')
@Index(['customerId'])
export class PushToken {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID du client (utilisateur CUSTOMER)' })
  @Column({ type: 'uuid' })
  customerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @ApiProperty({ description: 'Token Expo Push (ExponentPushToken[...])' })
  @Column({ type: 'varchar', length: 255 })
  expoPushToken: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
