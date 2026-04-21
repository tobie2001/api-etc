import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('user_notifications')
@Index(['userId', 'readAt'])
@Index(['userId', 'createdAt'])
export class UserNotification {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID de l’utilisateur (USER) destinataire' })
  @Column({ type: 'uuid' })
  userId: string;

  @ApiPropertyOptional({ description: 'ID du projet concerné (ex: projet assigné)' })
  @Column({ type: 'uuid', nullable: true })
  projectId: string | null;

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
