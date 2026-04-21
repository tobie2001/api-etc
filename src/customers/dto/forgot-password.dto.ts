import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class CustomerForgotPasswordDto {
  @ApiProperty({
    example: 'client@example.com',
    description: 'Email du compte à réinitialiser',
  })
  @IsEmail({}, { message: 'Veuillez entrer une adresse email valide' })
  email: string;
}