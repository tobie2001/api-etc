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
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';
import { Mission } from '../../missions/entities/mission.entity';

/**
 * Documents transferred by a driver to the admin for a given mission.
 * - interchange: exactly 2 document links (array of 2 URLs)
 * - deliveryNoteLink: 1 document link (URL)
 */
@Entity('driver_docs')
@Index(['missionId', 'driverId'], { unique: true })
export class DriverDoc {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Mission these documents belong to', required: false })
  @Column({ type: 'uuid', nullable: true })
  missionId: string | null;

  @ManyToOne(() => Mission, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'missionId' })
  mission: Mission;

  @ApiProperty({ description: 'Driver (user) who submitted the documents' })
  @Column({ type: 'uuid' })
  driverId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'driverId' })
  driver: User;

  @ApiProperty({
    description: 'Interchange documents (generic textual info or links)',
    type: [String],
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  interchange: string[] | null;

  @ApiProperty({
    description: 'Delivery note information (text or link)',
    required: false,
  })
  @Column({ type: 'varchar', length: 2048, nullable: true })
  deliveryNoteLink: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
