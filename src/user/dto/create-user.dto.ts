import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  IsEnum,
  IsNotEmpty,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { UserRole } from '../../common/enums/user-role.enum';

export class CreateUserDto {
  @ApiProperty({
    enum: UserRole,
    description: 'Rôle de l\'utilisateur (USER, TRANSPORT, TRANSIT, BOUTIQUE...)',
    example: UserRole.USER,
  })
  @IsEnum(UserRole)
  @IsNotEmpty()
  role: UserRole;

  @ApiProperty({ example: 'Kamga', description: 'Nom de famille ou nom complet' })
  @IsString()
  @MinLength(2)
  nom: string;

  @ApiPropertyOptional({ example: 'Jean', description: 'Prénom' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  prenom?: string;

  @ApiProperty({ example: 'jean.dupont@email.com', description: 'Adresse email' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+237691678341', description: 'Téléphone' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    example: 'MonMotDePasse123',
    description: 'Mot de passe (pour connexion)',
    minLength: 6,
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  password?: string;

  @ApiPropertyOptional({
    description: 'URL de l\'image de profil (hébergée sur Cloudinary ou autre)',
    example: 'https://res.cloudinary.com/xxx/upload/v1/profiles/user-123.jpg',
    maxLength: 500,
  })
  @IsOptional()
  @IsUrl({}, { message: 'L\'URL de l\'image doit être valide' })
  @MaxLength(500, { message: 'L\'URL ne peut pas dépasser 500 caractères' })
  image?: string;
}