import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';

/**
 * Notification from a driver when they encounter an issue on the route.
 * Fields: reason, stop duration (minutes), note.
 */
@Entity('driver_incidents')
@Index(['driverId', 'createdAt'])
export class DriverIncident {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Driver (user) who reported the incident' })
  @Column({ type: 'uuid' })
  driverId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'driverId' })
  driver: User;

  @ApiProperty({ example: 'Mechanical breakdown', description: 'Reason for the stop' })
  @Column({ type: 'varchar', length: 500 })
  reason: string;

  @ApiProperty({ example: 30, description: 'Stop duration in minutes', minimum: 0 })
  @Column({ type: 'int', default: 0 })
  stopDurationMinutes: number;

  @ApiPropertyOptional({ example: 'Waiting for tow truck', description: 'Additional note' })
  @Column({ type: 'text', nullable: true })
  note: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
