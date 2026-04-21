import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('admin_notifications')
@Index(['readAt', 'createdAt'])
export class AdminNotification {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiPropertyOptional({ description: 'ID de la commande concernée (optionnel pour incident/mission)' })
  @Column({ type: 'uuid', nullable: true })
  orderId: string | null;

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