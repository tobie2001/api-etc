import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class RegisterPushTokenDto {
  @ApiProperty({
    description: 'Token Expo Push (ExponentPushToken[...])',
    example: 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le token est requis' })
  @MaxLength(255)
  expoPushToken: string;
}
