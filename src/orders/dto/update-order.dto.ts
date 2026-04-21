import {
  IsString,
  IsEnum,
  IsDateString,
  IsOptional,
  IsObject,
  IsUUID,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '../entities/order.entity';
import { OrderType } from '../../common/enums/order-type.enum';

export class UpdateOrderDto {
  @ApiPropertyOptional({ description: 'ID du client (UUID utilisateur CUSTOMER)' })
  @IsOptional()
  @IsUUID()
  customerId?: string;

  @ApiPropertyOptional({ enum: OrderType })
  @IsOptional()
  @IsEnum(OrderType)
  orderType?: OrderType;

  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  statut?: OrderStatus;

  @ApiPropertyOptional({ description: 'Date de la commande (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ description: 'ID du projet' })
  @IsOptional()
  @IsUUID()
  projectId?: string | null;

  @ApiPropertyOptional({ description: 'Détails (structure selon orderType)' })
  @IsOptional()
  @IsObject()
  details?: Record<string, unknown> | null;

  // ── Justification du changement de statut ────────────────────────────────

  @ApiPropertyOptional({
    description:
      'Statut précédent avant ce changement (utilisé pour construire statusHistory)',
    example: 'En attente',
  })
  @IsOptional()
  @IsString()
  statusFrom?: string;

  @ApiPropertyOptional({
    description:
      'URL Cloudinary de la preuve / justificatif (reçu d\'avance, bon de livraison…)',
    example: 'https://res.cloudinary.com/xxx/image/upload/v.../proof.jpg',
  })
  @IsOptional()
  @IsUrl()
  statusProofUrl?: string;

  @ApiPropertyOptional({
    description: 'Note explicative du changement de statut (raison, commentaire)',
    maxLength: 1000,
    example: 'Avance de 150 000 XAF reçue le 24/03/2026',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  statusNote?: string;
}