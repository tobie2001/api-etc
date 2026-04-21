import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsUUID,
  IsString,
  IsOptional,
  ValidateNested,
  ArrayMinSize,
  IsInt,
  Min,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export const DURATION_UNITS = ['jour', 'semaine', 'mois', 'annee'] as const;
export type DurationUnit = (typeof DURATION_UNITS)[number];

export class DetailsLocationLineDto {
  @ApiProperty({ description: 'UUID du véhicule' })
  @IsUUID()
  vehicleId: string;

  @ApiProperty({ description: 'Durée de la location', example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  duration: number;

  @ApiProperty({
    description: 'Unité de la durée',
    enum: DURATION_UNITS,
    example: 'semaine',
  })
  @IsIn(DURATION_UNITS, { message: 'durationUnit doit être: jour, semaine, mois ou annee' })
  durationUnit: DurationUnit;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;
}

export class DetailsLocationDto {
  @ApiProperty({ type: [DetailsLocationLineDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Au moins un véhicule requis' })
  @ValidateNested({ each: true })
  @Type(() => DetailsLocationLineDto)
  lines: DetailsLocationLineDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;
}
