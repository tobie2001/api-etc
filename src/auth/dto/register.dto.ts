import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';

/** Inscription client (CUSTOMER) : nom entreprise, email, optionnel téléphone, mot de passe. */
export class RegisterDto {
  @ApiProperty({ example: 'Entreprise Dupont SARL', description: 'Nom de l\'entreprise' })
  @IsString()
  @MinLength(2, { message: 'Le nom de l\'entreprise doit contenir au moins 2 caractères' })
  nomEntreprise: string;

  @ApiProperty({ example: 'contact@entreprise.com', description: 'Adresse email' })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @ApiPropertyOptional({ example: '+237691678341', description: 'Téléphone' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    example: 'MonMotDePasse123',
    description: 'Mot de passe (min. 6 caractères)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  password: string;
}
