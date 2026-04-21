import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
  MaxLength,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDriverIncidentDto {
  @ApiProperty({
    description: 'Driver (user) ID who reports the incident',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  driverId: string;

  @ApiProperty({
    description: 'Reason for the stop',
    example: 'Mechanical breakdown',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason: string;

  @ApiProperty({
    description: 'Stop duration in minutes',
    example: 30,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stopDurationMinutes: number;

  @ApiPropertyOptional({
    description: 'Additional note',
    example: 'Waiting for tow truck',
  })
  @IsOptional()
  @IsString()
  note?: string;
}
