import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsNumber, Min, IsIn } from 'class-validator';

export const TONNAGE_UNITS = ['kg', 't'] as const;
export type TonnageUnit = (typeof TONNAGE_UNITS)[number];

export class DetailsTransitDto {
  @ApiProperty({ example: 'Douala' })
  @IsString()
  depart: string;

  @ApiProperty({ example: 'Yaoundé' })
  @IsString()
  destination: string;

  @ApiPropertyOptional({ example: 1500, minimum: 0, description: 'Valeur du tonnage' })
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

  @ApiPropertyOptional({ example: '2024-03-20' })
  @IsOptional()
  @IsDateString()
  datePrevue?: string;

  @ApiPropertyOptional({
    example: '2024-03-22',
    description: 'Date réelle de livraison (renseignée automatiquement quand la commande est terminée)',
  })
  @IsOptional()
  @IsDateString()
  dateLivraison?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}
