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
 * Profil client (1:1 avec User lorsque role = CUSTOMER).
 * Données spécifiques aux clients : adresse, pays, ville.
 */
@Entity('customer_profiles')
export class CustomerProfile {
  @ApiProperty({ description: 'ID utilisateur (FK vers users)' })
  @PrimaryColumn('uuid')
  userId: string;

  @OneToOne(() => User, (user) => user.customerProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty({ example: '123 Rue de la Paix', description: 'Adresse postale' })
  @Column({ type: 'text' })
  adresse: string;

  @ApiProperty({ example: 'France', description: 'Pays' })
  @Column({ length: 100 })
  pays: string;

  @ApiProperty({ example: 'Paris', description: 'Ville' })
  @Column({ length: 100 })
  ville: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
