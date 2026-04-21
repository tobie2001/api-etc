import { IsString, IsNumber, IsNotEmpty, IsOptional, Min, IsArray, ArrayMaxSize, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePieceDto {
  @ApiProperty({
    description: 'Nom de la pièce',
    example: 'Plaquette de frein',
  })
  @IsString()
  @IsNotEmpty()
  nom: string;

  @ApiPropertyOptional({
    description: 'Référence de la pièce',
    example: 'BRK-001',
  })
  @IsString()
  @IsOptional()
  reference?: string;

  @ApiProperty({
    description: 'Prix de vente de la pièce',
    example: 45.99,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  prixVente: number;

  @ApiPropertyOptional({
    description: 'Description détaillée de la pièce',
    example: 'Plaquettes de frein avant pour véhicules légers',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Nom du fournisseur',
    example: 'AutoParts SA',
  })
  @IsString()
  @IsNotEmpty()
  fournisseur: string;

  @ApiPropertyOptional({
    description: 'Quantité en stock',
    example: 25,
    minimum: 0,
    default: 0,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  stock?: number;

  @ApiPropertyOptional({
    description: 'URLs des images (max 4, ex. Cloudinary)',
    example: ['https://res.cloudinary.com/xxx/upload/v1/abc.jpg'],
    maxItems: 4,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4, { message: 'Maximum 4 images autorisées' })
  @IsUrl({}, { each: true, message: 'Chaque image doit être une URL valide' })
  images?: string[];
}