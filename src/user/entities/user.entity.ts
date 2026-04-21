import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @ApiProperty({ description: 'Identifiant unique (UUID)' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ enum: UserRole, description: 'Rôle de l\'utilisateur' })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @ApiProperty({ example: 'Dupont', description: 'Nom de famille ou nom complet' })
  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @ApiProperty({ example: 'Jean', description: 'Prénom (optionnel pour client/conducteur)' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  prenom: string | null;

  @ApiProperty({ example: 'jean.dupont@email.com' })
  @Column({ type: 'varchar', unique: true, length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Exclude()
  passwordHash: string | null;

  @ApiProperty({ example: '+237691678341', description: 'Téléphone / contact' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @ApiPropertyOptional({
    description: 'URL de l\'image de profil (hébergée sur Cloudinary ou autre)',
    example: 'https://res.cloudinary.com/xxx/upload/v1/profiles/user-123.jpg',
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Exclude()
  resetPasswordToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  @Exclude()
  resetPasswordExpires: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations 1:1 (profil selon le rôle) — références par nom pour éviter imports circulaires
  @OneToOne('CustomerProfile', 'user')
  customerProfile?: unknown;

  @OneToOne('DriverProfile', 'user')
  driverProfile?: unknown;
}