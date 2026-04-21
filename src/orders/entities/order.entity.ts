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
import { OrderType } from '../../common/enums/order-type.enum';
import { Projet } from '../../projets/entities/projet.entity';

export enum OrderStatus {
  EN_ATTENTE = 'En attente',
  EN_COURS   = 'En cours',
  TERMINEE   = 'Terminée',
}

export type OrderDetails = Record<string, unknown>;

/**
 * Entrée dans l'historique de changement de statut.
 * Stockée dans le champ jsonb `statusHistory` (tableau).
 */
export interface StatusHistoryEntry {
  /** Statut avant le changement */
  from: string;
  /** Nouveau statut */
  to: string;
  /** Date/heure du changement (ISO 8601) */
  at: string;
  /** URL Cloudinary du justificatif (reçu, bon de livraison…) */
  proofUrl?: string | null;
  /** Note explicative saisie par l'admin */
  note?: string | null;
}

@Entity('orders')
@Index(['statut', 'createdAt'])
@Index(['date'])
@Index(['customerId'])
@Index(['orderType'])
export class Order {
  @ApiProperty({ description: 'Identifiant unique' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID du client (utilisateur CUSTOMER)' })
  @Column({ type: 'uuid' })
  customerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @ApiProperty({ enum: OrderType })
  @Column({ type: 'enum', enum: OrderType })
  orderType: OrderType;

  @ApiProperty({ enum: OrderStatus })
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.EN_ATTENTE })
  statut: OrderStatus;

  @ApiProperty({ description: 'Date de la commande' })
  @Column({ type: 'date' })
  date: Date;

  @ApiProperty({ description: 'Détails (structure selon orderType)' })
  @Column({ type: 'jsonb', nullable: true })
  details: OrderDetails | null;

  @ApiPropertyOptional({ description: 'Projet rattaché' })
  @Column({ type: 'uuid', nullable: true })
  projectId: string | null;

  @ManyToOne(() => Projet, (p) => p.orders, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'projectId' })
  projet: Projet | null;

  /**
   * Historique des changements de statut.
   * Tableau de StatusHistoryEntry — chaque entrée contient :
   *   from, to, at, proofUrl (Cloudinary), note
   *
   * Exemple :
   * [
   *   { from: "En attente", to: "En cours", at: "2026-03-24T10:00:00Z",
   *     proofUrl: "https://res.cloudinary.com/…/receipt.jpg",
   *     note: "Avance 150 000 XAF reçue" },
   *   { from: "En cours", to: "Terminée", at: "2026-03-25T14:30:00Z",
   *     proofUrl: "https://res.cloudinary.com/…/delivery.jpg",
   *     note: null }
   * ]
   */
  @ApiPropertyOptional({
    description: 'Historique des changements de statut (preuve + note)',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        from:     { type: 'string', example: 'En attente' },
        to:       { type: 'string', example: 'En cours'   },
        at:       { type: 'string', format: 'date-time'   },
        proofUrl: { type: 'string', nullable: true        },
        note:     { type: 'string', nullable: true        },
      },
    },
  })
  @Column({ type: 'jsonb', nullable: true, default: () => "'[]'" })
  statusHistory: StatusHistoryEntry[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}