import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DriverResponseDto {
  @ApiProperty({ description: 'ID unique du conducteur (UUID utilisateur)' })
  id: string;

  @ApiProperty({ example: 'Jean Dupont' })
  nomComplet: string;

  @ApiProperty({ example: 'Permis C' })
  typePermis: string;

  @ApiProperty({ required: false })
  competence: string | null;

  @ApiProperty({ example: '678476473' })
  contact: string;

  @ApiProperty({ example: 'jean.dupont@example.com' })
  email: string;

  @ApiPropertyOptional({ 
    description: 'Mot de passe hashé du chauffeur',
    example: '$2b$10$X7VYx8Z9q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6'
  })
  password: string | null;  // Changé de ?: string à string | null

  @ApiProperty({ required: false })
  latitude: number | null;

  @ApiProperty({ required: false })
  longitude: number | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}