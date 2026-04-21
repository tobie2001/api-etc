import {
  Entity,
  Column,
  PrimaryColumn,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';

/**
 * Profil conducteur (1:1 avec User lorsque role = DRIVER).
 * Données spécifiques : permis, compétences, position GPS.
 */
@Entity('driver_profiles')
export class DriverProfile {
  @ApiProperty({ description: 'ID utilisateur (FK vers users)' })
  @PrimaryColumn('uuid')
  userId: string;

  @OneToOne(() => User, (user) => user.driverProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ example: 'Permis C', description: 'Type de permis' })
  @Column({ type: 'varchar', length: 100 })
  typePermis: string;

  @ApiProperty({ description: 'Compétences / document', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true })
  competence: string | null;

  @ApiProperty({ description: 'Latitude GPS', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number | null;

  @ApiProperty({ description: 'Longitude GPS', required: false })
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
