import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'utilisateur@example.com' })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;
}
