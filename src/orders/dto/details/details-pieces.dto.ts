import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsUUID,
  IsInt,
  Min,
  IsString,
  IsOptional,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class DetailsPiecesLineDto {
  @ApiProperty()
  @IsUUID()
  pieceId: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class DetailsPiecesDto {
  @ApiProperty({ type: [DetailsPiecesLineDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DetailsPiecesLineDto)
  lines: DetailsPiecesLineDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiPropertyOptional({
    example: '2024-03-20',
    description: 'Date prévue de disponibilité / livraison des pièces',
  })
  @IsOptional()
  @IsString()
  datePrevue?: string;

  @ApiPropertyOptional({
    example: '2024-03-22',
    description: 'Date réelle de livraison des pièces (renseignée automatiquement quand la commande est terminée)',
  })
  @IsOptional()
  @IsString()
  dateLivraison?: string;
}
