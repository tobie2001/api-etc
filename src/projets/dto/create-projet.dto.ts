import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class CreateProjetDto {
  @ApiProperty({ description: 'Nom du projet', example: 'Développement application mobile' })
  @IsString()
  @IsNotEmpty()
  projet: string;

  @ApiProperty({ description: 'ID du client (UUID utilisateur CUSTOMER)' })
  @IsUUID()
  customerId: string;

  @ApiPropertyOptional({ description: 'ID de l’utilisateur (USER) à qui assigner le projet' })
  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;
}
