import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'MotDePasse123',
    minLength: 6,
    description: 'Mot de passe en clair (jamais le hash). Min. 6 caractères.',
  })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  password: string;

  @ApiPropertyOptional({
    description: 'Si true, seuls les rôles SUPER_USER, USER, TRANSPORT, TRANSIT et BOUTIQUE peuvent se connecter (interface admin).',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  forAdmin?: boolean;
}
