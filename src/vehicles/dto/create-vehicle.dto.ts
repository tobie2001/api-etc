import { IsString, IsNotEmpty, IsOptional, IsUrl, MaxLength, IsNumber, Min, Max, IsArray, ArrayMaxSize } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty({
    description: 'Immatriculation du véhicule',
    example: 'AB-123-CD',
    required: true,
    maxLength: 50,
  })
  @IsString({ message: 'L\'immatriculation doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'L\'immatriculation est requise' })
  @MaxLength(50, { message: 'L\'immatriculation ne peut pas dépasser 50 caractères' })
  immatriculation: string;

  @ApiProperty({
    description: 'Nom du véhicule',
    example: 'Toyota Hilux',
    required: true,
    maxLength: 255,
  })
  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le nom est requis' })
  @MaxLength(255, { message: 'Le nom ne peut pas dépasser 255 caractères' })
  nom: string;

  @ApiProperty({
    description: 'Numéro de châssis du véhicule',
    example: 'VIN123456789ABCDE',
    required: true,
    maxLength: 100,
  })
  @IsString({ message: 'Le numéro de châssis doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le numéro de châssis est requis' })
  @MaxLength(100, { message: 'Le numéro de châssis ne peut pas dépasser 100 caractères' })
  numeroChassis: string;

  @ApiProperty({
    description: 'URL du document du véhicule (PDF hébergé en ligne)',
    example: 'https://cloudinary.com/vehicles/document-123.pdf',
    required: false,
    maxLength: 500,
  })
  @IsOptional()
  @IsUrl({}, { message: 'L\'URL du document doit être valide' })
  @MaxLength(500, { message: 'L\'URL ne peut pas dépasser 500 caractères' })
  documents?: string;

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

  @ApiProperty({
    description: 'Latitude de la position GPS',
    example: 3.8480,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'La latitude doit être un nombre' })
  @Min(-90, { message: 'La latitude doit être supérieure ou égale à -90' })
  @Max(90, { message: 'La latitude doit être inférieure ou égale à 90' })
  latitude?: number;

  @ApiProperty({
    description: 'Longitude de la position GPS',
    example: 11.5021,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'La longitude doit être un nombre' })
  @Min(-180, { message: 'La longitude doit être supérieure ou égale à -180' })
  @Max(180, { message: 'La longitude doit être inférieure ou égale à 180' })
  longitude?: number;

  @ApiProperty({
    description: 'Numéro / identifiant du boîtier GPS associé au véhicule',
    example: 'GPS-BOX-123456789',
    required: false,
    maxLength: 100,
  })
  @IsOptional()
  @IsString({ message: 'Le numéro de boîtier GPS doit être une chaîne de caractères' })
  @MaxLength(100, { message: 'Le numéro de boîtier GPS ne peut pas dépasser 100 caractères' })
  numeroBoitierGps?: string;
}