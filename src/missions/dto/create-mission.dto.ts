import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsDateString,
  Min,
  MaxLength,
  IsOptional,
  IsUUID,
  IsEnum,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateMissionDto {
  @ApiProperty({
    description: 'Type de marchandise',
    example: 'Containers',
    required: true,
    maxLength: 255,
  })
  @IsString({ message: 'Le type de marchandise doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le type de marchandise est requis' })
  @MaxLength(255, { message: 'Le type de marchandise ne peut pas dépasser 255 caractères' })
  typeMarchandise: string;

  @ApiProperty({
    description: 'Tonnage',
    example: 25.5,
    minimum: 0,
    type: 'number',
    required: true,
  })
  @IsNumber({}, { message: 'Le tonnage doit être un nombre' })
  @Min(0, { message: 'Le tonnage doit être supérieur ou égal à 0' })
  @Type(() => Number)
  tonnage: number;

  @ApiProperty({
    description: 'Unité du tonnage : kg ou t',
    example: 'kg',
    enum: ['kg', 't'],
    required: false,
  })
  @IsOptional()
  @IsIn(['kg', 't'], { message: 'tonnageUnit doit être kg ou t' })
  tonnageUnit?: 'kg' | 't';

  @ApiProperty({
    description: 'Lieu de départ',
    example: 'Paris, France',
    required: true,
    maxLength: 255,
  })
  @IsString({ message: 'Le lieu de départ doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le lieu de départ est requis' })
  @MaxLength(255, { message: 'Le lieu de départ ne peut pas dépasser 255 caractères' })
  depart: string;

  @ApiProperty({
    description: 'Lieu de destination',
    example: 'Londres, UK',
    required: true,
    maxLength: 255,
  })
  @IsString({ message: 'Le lieu de destination doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le lieu de destination est requis' })
  @MaxLength(255, { message: 'Le lieu de destination ne peut pas dépasser 255 caractères' })
  destination: string;

  @ApiProperty({
    description: 'Date de livraison (format ISO 8601)',
    example: '2024-02-15',
    type: 'string',
    format: 'date',
    required: true,
  })
  @IsDateString({}, { message: 'La date de livraison doit être au format valide (ISO 8601)' })
  DateLivraison: string;

  @ApiProperty({
    description: 'Note',
    example: 'Fragile',
    required: false,
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({
    description: 'ID du chauffeur (utilisateur rôle DRIVER) à qui la mission est confiée',
    example: '123e4567-e89b-12d3-a456-426614174099',
    required: false,
  })
  @IsOptional()
  @IsUUID('4', { message: 'driverId doit être un UUID valide' })
  driverId?: string;

  @ApiProperty({
    description: 'ID du client (utilisateur CUSTOMER) concerné par la mission',
    example: '123e4567-e89b-12d3-a456-426614174111',
    required: false,
  })
  @IsOptional()
  @IsUUID('4', { message: 'customerId doit être un UUID valide' })
  customerId?: string;

  @ApiProperty({
    description: 'ID de la commande associée (en attente)',
    example: '123e4567-e89b-12d3-a456-426614174222',
    required: false,
  })
  @IsOptional()
  @IsUUID('4', { message: 'orderId doit être un UUID valide' })
  orderId?: string;

  @ApiProperty({
    description: 'Statut initial de la mission',
    example: 'EN_ATTENTE',
    required: false,
    enum: ['EN_ATTENTE', 'EN_COURS', 'TERMINEE'],
  })
  @IsOptional()
  @IsEnum(['EN_ATTENTE', 'EN_COURS', 'TERMINEE'], {
    message: 'Le statut doit être EN_ATTENTE, EN_COURS ou TERMINEE',
  })
  status?: 'EN_ATTENTE' | 'EN_COURS' | 'TERMINEE';

  @ApiProperty({
    description: 'Lien Cloudinary du document GET-PASS (PDF)',
    required: false,
    example: 'https://res.cloudinary.com/.../get-pass.pdf',
  })
  @IsOptional()
  @IsString()
  getPassUrl?: string;

  @ApiProperty({
    description: 'Lien Cloudinary du TICKET (PDF)',
    required: false,
    example: 'https://res.cloudinary.com/.../ticket.pdf',
  })
  @IsOptional()
  @IsString()
  ticketUrl?: string;
}
