import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('pieces')
export class Piece {
  @ApiProperty({
    description: 'ID unique de la pièce',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Nom de la pièce',
    example: 'Plaquette de frein',
  })
  @Column({ type: 'varchar', length: 255 })
  nom: string;

  @ApiPropertyOptional({
    description: 'Référence de la pièce',
    example: 'BRK-001',
  })
  @Column({ type: 'varchar', length: 100, nullable: true })
  reference: string;

  @ApiProperty({
    description: 'Prix de vente de la pièce',
    example: 45.99,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'prix_vente' })
  prixVente: number;

  @ApiPropertyOptional({
    description: 'Description détaillée de la pièce',
    example: 'Plaquettes de frein avant pour véhicules légers',
  })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Nom du fournisseur',
    example: 'AutoParts SA',
  })
  @Column({ type: 'varchar', length: 255 })
  fournisseur: string;

  @ApiProperty({
    description: 'Quantité en stock',
    example: 25,
    default: 0,
  })
  @Column({ type: 'int', default: 0 })
  stock: number;

  @ApiPropertyOptional({
    description: 'URLs des images (max 4)',
    example: ['https://res.cloudinary.com/xxx/image1.jpg', 'https://res.cloudinary.com/xxx/image2.jpg'],
  })
  @Column({ type: 'json', nullable: true })
  images: string[] | null;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour',
    example: '2024-01-15T14:45:00Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}