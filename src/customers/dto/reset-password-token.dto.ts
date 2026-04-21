import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CustomerResetPasswordDto {
  @ApiProperty({
    description: 'Token temporaire reçu après vérification du code',
  })
  @IsString()
  token: string;

  @ApiProperty({
    example: 'NouveauMotDePasse123',
    description: 'Nouveau mot de passe (min. 6 caractères)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  newPassword: string;
}