import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsOptional, IsDateString, IsIn, IsUrl } from 'class-validator';

export const TONNAGE_UNITS = ['kg', 't'] as const;
export type TonnageUnit = (typeof TONNAGE_UNITS)[number];

export class DetailsTransportDto {
  @ApiProperty({ example: 'Paris, France' })
  @IsString()
  depart: string;

  @ApiProperty({ example: 'Lyon, France' })
  @IsString()
  destination: string;

  @ApiPropertyOptional({ example: 12.5, minimum: 0, description: 'Valeur du tonnage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  tonnage?: number;

  @ApiPropertyOptional({
    example: 'kg',
    enum: TONNAGE_UNITS,
    description: 'Unité du tonnage : kg ou t (tonne)',
  })
  @IsOptional()
  @IsIn(TONNAGE_UNITS, { message: 'tonnageUnit doit être kg ou t' })
  tonnageUnit?: TonnageUnit;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  typeMarchandise?: string;

  @ApiPropertyOptional({ example: '2024-03-15' })
  @IsOptional()
  @IsDateString()
  dateLivraison?: string;

  @ApiPropertyOptional({
    example: '2024-03-14',
    description: 'Date prévue de livraison (optionnelle, pour distinguer prévue vs réelle)',
  })
  @IsOptional()
  @IsDateString()
  datePrevue?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/bordereau.pdf',
    description:
      'Lien du bordereau de réception. Fourni par l\'admin lors du passage à "Terminée".',
  })
  @IsOptional()
  @IsUrl({}, { message: 'deliveryNoteLink doit être une URL valide (http/https)' })
  deliveryNoteLink?: string;

  @ApiPropertyOptional({
    example: '2024-03-15T10:30:00.000Z',
    description: 'Date réelle de livraison (renseignée automatiquement lors du passage à "Terminée").',
  })
  @IsOptional()
  @IsDateString()
  actualDeliveryAt?: string;
}