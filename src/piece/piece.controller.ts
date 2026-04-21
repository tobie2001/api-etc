import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { PieceService } from './piece.service';
import { CreatePieceDto } from './dto/create-piece.dto';
import { UpdatePieceDto } from './dto/update-piece.dto';
import { Piece } from './entities/piece.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

/** Rôles autorisés en lecture */
const READ_ROLES = [
  UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER,
] as const;

/** Rôles autorisés en écriture */
const WRITE_ROLES = [  UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER] as const;

@ApiTags('pieces')
@Controller('pieces')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PieceController {
  constructor(private readonly pieceService: PieceService) {}

  // ── Écriture : SUPER_USER et USER uniquement ────────────────────────────

  @Post()
  @Roles(...WRITE_ROLES)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Créer une nouvelle pièce' })
  @ApiBody({ type: CreatePieceDto })
  @ApiResponse({ status: 201, description: 'La pièce a été créée avec succès', type: Piece })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  create(@Body() createPieceDto: CreatePieceDto) {
    return this.pieceService.create(createPieceDto);
  }

  @Patch(':id')
  @Roles(...WRITE_ROLES)
  @ApiOperation({ summary: 'Mettre à jour une pièce' })
  @ApiParam({ name: 'id', type: String, description: 'ID unique de la pièce (UUID)', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiBody({ type: UpdatePieceDto })
  @ApiResponse({ status: 200, description: 'Pièce mise à jour avec succès', type: Piece })
  @ApiResponse({ status: 404, description: 'Pièce non trouvée' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  update(@Param('id') id: string, @Body() updatePieceDto: UpdatePieceDto) {
    return this.pieceService.update(id, updatePieceDto);
  }

  @Delete(':id')
  @Roles(...WRITE_ROLES)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une pièce' })
  @ApiParam({ name: 'id', type: String, description: 'ID unique de la pièce (UUID)', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 204, description: 'Pièce supprimée avec succès' })
  @ApiResponse({ status: 404, description: 'Pièce non trouvée' })
  remove(@Param('id') id: string) {
    return this.pieceService.remove(id);
  }

  // ── Lecture : tous les rôles admin + CUSTOMER ───────────────────────────

  @Get()
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Liste toutes les pièces avec pagination et recherche (boutique)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Numéro de la page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: "Nombre d'éléments par page" })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Recherche par nom, référence ou fournisseur' })
  @ApiResponse({
    status: 200,
    description: 'Liste des pièces avec pagination',
    schema: {
      properties: {
        data: { type: 'array', items: { $ref: '#/components/schemas/Piece' } },
        total: { type: 'number', example: 100 },
        page: { type: 'number', example: 1 },
        lastPage: { type: 'number', example: 10 },
      },
    },
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.pieceService.findAll(page, limit, search);
  }

  @Get('fournisseur/:fournisseur')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Rechercher des pièces par fournisseur' })
  @ApiParam({ name: 'fournisseur', type: String, description: 'Nom du fournisseur (recherche partielle)', example: 'AutoParts' })
  @ApiResponse({ status: 200, description: 'Liste des pièces du fournisseur', type: [Piece] })
  findByFournisseur(@Param('fournisseur') fournisseur: string) {
    return this.pieceService.findByFournisseur(fournisseur);
  }

  @Get(':id')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer une pièce par son ID' })
  @ApiParam({ name: 'id', type: String, description: 'ID unique de la pièce (UUID)', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: 'Pièce trouvée', type: Piece })
  @ApiResponse({ status: 404, description: 'Pièce non trouvée' })
  findOne(@Param('id') id: string) {
    return this.pieceService.findOne(id);
  }
}