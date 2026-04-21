import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';
import { Order } from '../../orders/entities/order.entity';

@Entity('missions')
export class Mission {
  @ApiProperty({
    description: 'Identifiant unique de la mission',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Type de marchandise',
    example: 'Containers',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  typeMarchandise: string;

  @ApiProperty({
    description: 'Tonnage',
    example: 25.5,
    type: 'number',
    minimum: 0,
  })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  tonnage: number;

  @ApiPropertyOptional({
    description: 'Unité du tonnage : kg ou t (défaut kg si absent)',
    example: 'kg',
    enum: ['kg', 't'],
  })
  @Column({ type: 'varchar', length: 2, nullable: true, default: 'kg' })
  tonnageUnit?: 'kg' | 't' | null;

  @ApiProperty({
    description: 'Lieu de départ',
    example: 'Paris, France',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  depart: string;

  @ApiProperty({
    description: 'Lieu de destination',
    example: 'Londres, UK',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  destination: string;

  @ApiProperty({
    description: 'Date de livraison prévue (client)',
    example: '2024-02-15',
    type: 'string',
    format: 'date',
  })
  @Column({ type: 'date', nullable: false })
  DateLivraison: Date;

  @ApiPropertyOptional({
    description: 'Date réelle de livraison (effectivement réalisée)',
    example: '2024-02-16T15:30:00Z',
    type: 'string',
    format: 'date-time',
  })
  @Column({ type: 'timestamp', nullable: true })
  actualDeliveryAt?: Date | null;

  @ApiProperty({
    description: 'Note',
    example: 'Fragile',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  note?: string;

  @ApiProperty({
    description: 'Chauffeur (utilisateur rôle DRIVER) assigné à la mission',
    required: false,
  })
  @Column({ type: 'uuid', nullable: true })
  driverId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'driverId' })
  driver?: User | null;

  @ApiPropertyOptional({
    description: 'Client (utilisateur CUSTOMER) concerné par la mission',
    example: '123e4567-e89b-12d3-a456-426614174099',
  })
  @Column({ type: 'uuid', nullable: true })
  customerId?: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'customerId' })
  customer?: User | null;

  @ApiPropertyOptional({
    description: 'Commande liée à cette mission (optionnelle)',
    example: '123e4567-e89b-12d3-a456-426614174555',
  })
  @Column({ type: 'uuid', nullable: true })
  orderId?: string | null;

  @ManyToOne(() => Order, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'orderId' })
  order?: Order | null;

  @ApiProperty({
    description: "Statut de la mission",
    example: 'EN_COURS',
    enum: ['EN_ATTENTE', 'EN_COURS', 'TERMINEE'],
    default: 'EN_ATTENTE',
  })
  @Column({ type: 'varchar', length: 20, default: 'EN_ATTENTE' })
  status: 'EN_ATTENTE' | 'EN_COURS' | 'TERMINEE';

  @ApiProperty({
    description: "Nombre d'interchanges envoyés par le conducteur pour cette mission",
    example: 0,
  })
  @Column({ type: 'int', default: 0 })
  interchangeCount: number;

  @ApiProperty({
    description: 'Le chauffeur a-t-il confirmé explicitement cette mission ?',
    example: false,
  })
  @Column({ type: 'boolean', default: false })
  driverConfirmed: boolean;

  @ApiProperty({
    description: 'Le bordereau a-t-il été envoyé par le conducteur ?',
    example: false,
  })
  @Column({ type: 'boolean', default: false })
  deliveryNoteSent: boolean;

  @ApiPropertyOptional({
    description: 'Lien Cloudinary du document GET-PASS pour le chauffeur',
    example: 'https://res.cloudinary.com/.../get-pass.pdf',
  })
  @Column({ type: 'text', nullable: true })
  getPassUrl?: string | null;

  @ApiPropertyOptional({
    description: "Lien Cloudinary du TICKET d'accès pour le chauffeur",
    example: 'https://res.cloudinary.com/.../ticket.pdf',
  })
  @Column({ type: 'text', nullable: true })
  ticketUrl?: string | null;

  @ApiProperty({
    description: 'Date de création de l\'enregistrement',
    example: '2024-02-15T10:30:00Z',
  })
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour de l\'enregistrement',
    example: '2024-02-15T14:45:00Z',
  })
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
