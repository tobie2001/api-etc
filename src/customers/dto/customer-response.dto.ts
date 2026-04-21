import { ApiProperty } from '@nestjs/swagger';

/**
 * Réponse API pour un client (User + CustomerProfile).
 * L'id est l'UUID de l'utilisateur.
 */
export class CustomerResponseDto {
  @ApiProperty({ description: 'ID unique du client (UUID utilisateur)' })
  id: string;

  @ApiProperty({ example: 'Jean Dupont' })
  particulier: string;

  @ApiProperty({ example: '+33612345678' })
  portable: string;

  @ApiProperty({ example: 'dupont@example.com' })
  email: string;

  @ApiProperty({ example: '123 Rue de la Paix' })
  adresse: string;

  @ApiProperty({ example: 'France' })
  pays: string;

  @ApiProperty({ example: 'Paris' })
  ville: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
