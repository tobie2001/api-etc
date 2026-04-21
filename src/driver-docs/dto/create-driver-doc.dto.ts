import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsUUID,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDriverDocDto {
  @ApiProperty({
    description: 'Mission ID these documents belong to (optional for simple logs)',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsUUID(undefined, { each: false })
  @IsOptional()
  missionId?: string;

  @ApiProperty({
    description: 'Driver (user) ID submitting the documents',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  driverId: string;

  @ApiProperty({
    description:
      'Interchange information: generic textual description or links (optional, typically up to 2 entries)',
    type: [String],
    required: false,
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'interchange must contain at least 1 entry' })
  @ArrayMaxSize(5, { message: 'interchange cannot contain more than 5 entries' })
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  interchange?: string[];

  @ApiProperty({
    description: 'Delivery note information (text or link)',
    example: 'Bordereau filmé par le conducteur',
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  deliveryNoteLink?: string;
}
