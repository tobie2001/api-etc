import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpStatus,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { ResetPasswordDto } from 'src/common/dto/reset-password.dto';

const READ_ROLES = [
  UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER,
] as const;

const WRITE_ROLES = [
  UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER,
] as const;

@ApiTags('Chauffeurs')
@Controller('drivers')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  // ── Écriture ────────────────────────────────────────────────────────────

  @Post()
  @Roles(...WRITE_ROLES)
  @ApiOperation({ summary: 'Créer un nouveau chauffeur' })
  @ApiResponse({ status: 201, description: 'Chauffeur créé avec succès' })
  @ApiResponse({ status: 409, description: 'Un chauffeur avec cet email existe déjà' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  create(@Body() createDriverDto: CreateDriverDto) {
    return this.driversService.create(createDriverDto);
  }

  @Patch(':id')
  @Roles(...WRITE_ROLES)
  @ApiOperation({ summary: 'Mettre à jour un chauffeur' })
  @ApiResponse({ status: 200, description: 'Chauffeur mis à jour avec succès' })
  @ApiResponse({ status: 404, description: 'Chauffeur non trouvé' })
  @ApiResponse({ status: 409, description: 'Email déjà utilisé' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDriverDto: UpdateDriverDto,
  ) {
    return this.driversService.update(id, updateDriverDto);
  }

  @Patch(':id/reset-password')
  @Roles(...WRITE_ROLES)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Réinitialiser le mot de passe d\'un chauffeur' })
  @ApiResponse({ status: 200, description: 'Mot de passe réinitialisé avec succès' })
  @ApiResponse({ status: 404, description: 'Chauffeur non trouvé' })
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    return this.driversService.resetPassword(id, resetPasswordDto.password);
  }

  @Patch(':id/position')
  @Roles(
    UserRole.USER,
    UserRole.TRANSPORT,
    UserRole.TRANSIT,
    UserRole.BOUTIQUE,
    UserRole.CUSTOMER,
  )
  @ApiOperation({ summary: 'Mettre à jour la position GPS du chauffeur' })
  @ApiResponse({ status: 200, description: 'Position mise à jour avec succès' })
  @ApiResponse({ status: 404, description: 'Chauffeur non trouvé' })
  updatePosition(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('latitude') latitude: number,
    @Body('longitude') longitude: number,
  ) {
    return this.driversService.updatePosition(id, latitude, longitude);
  }

  @Delete(':id')
  @Roles(...WRITE_ROLES)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un chauffeur' })
  @ApiResponse({ status: 204, description: 'Chauffeur supprimé avec succès' })
  @ApiResponse({ status: 404, description: 'Chauffeur non trouvé' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.driversService.remove(id);
  }

  // ── Lecture ─────────────────────────────────────────────────────────────

  @Get()
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer tous les chauffeurs avec pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'Liste des chauffeurs récupérée avec succès' })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    if (page && limit) {
      return this.driversService.findAllPaginated(Number(page), Number(limit));
    }
    return this.driversService.findAll();
  }

  @Get('search')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Rechercher des chauffeurs' })
  @ApiQuery({ name: 'q', required: true, type: String, example: 'Jean' })
  @ApiResponse({ status: 200, description: 'Résultats de recherche' })
  search(@Query('q') query: string) {
    return this.driversService.search(query);
  }

  @Get('nearby')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer les chauffeurs à proximité' })
  @ApiQuery({ name: 'latitude', required: true, type: Number, example: 3.848 })
  @ApiQuery({ name: 'longitude', required: true, type: Number, example: 11.5021 })
  @ApiQuery({ name: 'radius', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'Chauffeurs à proximité' })
  findNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius?: number,
  ) {
    return this.driversService.findNearby(
      Number(latitude),
      Number(longitude),
      radius ? Number(radius) : 10,
    );
  }

  @Get(':id')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer un chauffeur par son ID' })
  @ApiResponse({ status: 200, description: 'Chauffeur trouvé' })
  @ApiResponse({ status: 404, description: 'Chauffeur non trouvé' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.driversService.findOne(id);
  }
}