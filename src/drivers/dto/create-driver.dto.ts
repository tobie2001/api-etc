import { Allow, IsString, IsNotEmpty, IsEmail, IsOptional, IsNumber, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDriverDto {
  @ApiProperty({
    description: 'Nom complet du chauffeur',
    example: 'Jean Dupont',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le nom complet est requis' })
  nomComplet: string;

  @ApiProperty({
    description: 'Type de permis du chauffeur',
    example: 'Permis B',
    enum: ['Permis AM', 'Permis A1', 'Permis A2', 'Permis A', 'Permis B', 'Permis BE', 'Permis B1', 'Permis C1', 'Permis C', 'Permis CE', 'Permis D1', 'Permis D', 'Permis DE'],
  })
  @IsString()
  @IsNotEmpty({ message: 'Le type de permis est requis' })
  typePermis: string;

  @ApiPropertyOptional({
    description: 'Chemin vers le document PDF de compétence',
    example: 'uploads/documents/competence-123.pdf',
  })
  @IsString()
  @IsOptional()
  competence?: string;

  @ApiProperty({
    description: 'Numéro de contact du chauffeur',
    example: '678476473',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le contact est requis' })
  contact: string;

  @ApiProperty({
    description: 'Email du chauffeur',
    example: 'jean.dupont@example.com',
  })
  @IsEmail({}, { message: 'Email invalide' })
  @IsNotEmpty({ message: "L'email est requis" })
  email: string;

  @ApiPropertyOptional({
    description: 'Mot de passe du compte chauffeur (min. 6 caractères)',
    example: 'MonMotDePasse123',
    minLength: 6,
  })
  @Allow()
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  password?: string;

  @ApiPropertyOptional({
    description: 'Latitude GPS du chauffeur',
    example: 3.8480,
  })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude GPS du chauffeur',
    example: 11.5021,
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;
}