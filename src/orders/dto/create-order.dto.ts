import {
  IsString,
  IsEnum,
  IsDateString,
  IsOptional,
  IsObject,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '../entities/order.entity';
import { OrderType } from '../../common/enums/order-type.enum';

export class CreateOrderDto {
  @ApiProperty({
    description: 'ID du client (UUID utilisateur avec rôle CUSTOMER)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  customerId: string;

  @ApiProperty({
    description: 'Type de commande',
    enum: OrderType,
  })
  @IsEnum(OrderType)
  orderType: OrderType;

  @ApiPropertyOptional({
    description: 'Statut',
    enum: OrderStatus,
    default: OrderStatus.EN_ATTENTE,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  statut?: OrderStatus;

  @ApiProperty({
    description: 'Date de la commande (ISO 8601)',
    example: '2024-02-15',
  })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({
    description: 'ID du projet auquel rattacher la commande (visible dans le projet)',
  })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({
    description:
      'Détails (structure validée selon orderType). LOCATION_VEHICULE: lines[{ vehicleId, duration, durationUnit (jour|semaine|mois|annee) }]. PIECES: lines[{ pieceId, quantity }]. TRANSPORT: depart, destination, tonnage. TRANSIT: depart, destination. Voir dto/details/*.dto.ts.',
    example: { depart: 'Paris', destination: 'Lyon', tonnage: 5 },
  })
  @IsOptional()
  @IsObject()
  details?: Record<string, unknown>;
}
