import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsNotEmpty, Length, Matches } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({
    example: 'Jean Dupont',
    description: 'Nom complet du client',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le nom du particulier est obligatoire' })
  @Length(2, 100, { message: 'Le nom doit contenir entre 2 et 100 caractères' })
  particulier: string;

  @ApiProperty({
    example: '+33612345678',
    description: 'Numéro de téléphone portable',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le numéro de portable est obligatoire' })
  @Matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/, {
    message: 'Le numéro de portable n\'est pas valide',
  })
  portable: string;

  @ApiProperty({
    example: 'jean.dupont@example.com',
    description: 'Adresse email du client',
    required: true,
  })
  @IsEmail({}, { message: 'L\'email n\'est pas valide' })
  @IsNotEmpty({ message: 'L\'email est obligatoire' })
  email: string;

  @ApiProperty({
    example: '123 Rue de la Paix, 75001',
    description: 'Adresse postale complète',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'L\'adresse est obligatoire' })
  @Length(5, 500, { message: 'L\'adresse doit contenir entre 5 et 500 caractères' })
  adresse: string;

  @ApiProperty({
    example: 'France',
    description: 'Pays de résidence',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le pays est obligatoire' })
  @Length(2, 100, { message: 'Le pays doit contenir entre 2 et 100 caractères' })
  pays: string;

  @ApiProperty({
    example: 'Paris',
    description: 'Ville de résidence',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'La ville est obligatoire' })
  @Length(2, 100, { message: 'La ville doit contenir entre 2 et 100 caractères' })
  ville: string;
}