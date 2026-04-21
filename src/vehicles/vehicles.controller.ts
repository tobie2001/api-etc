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
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

/** Rôles autorisés en lecture — tous les rôles admin */
const READ_ROLES = [
  UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER,
] as const;

/** Rôles autorisés en écriture */
const WRITE_ROLES = [UserRole.SUPER_USER,
  UserRole.USER,
  UserRole.TRANSPORT,
  UserRole.TRANSIT,
  UserRole.BOUTIQUE,
  UserRole.CUSTOMER,] as const;

@ApiTags('Véhicules')
@Controller('vehicles')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  // ── Écriture : SUPER_USER et USER uniquement ────────────────────────────

  @Post()
  @Roles(...WRITE_ROLES)
  @ApiOperation({ summary: 'Créer un nouveau véhicule' })
  @ApiResponse({ status: 201, description: 'Véhicule créé avec succès' })
  @ApiResponse({ status: 409, description: 'Un véhicule avec cette immatriculation existe déjà' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  create(@Body() createVehicleDto: CreateVehicleDto) {
    return this.vehiclesService.create(createVehicleDto);
  }

  @Patch(':id')
  @Roles(...WRITE_ROLES)
  @ApiOperation({ summary: 'Mettre à jour un véhicule' })
  @ApiResponse({ status: 200, description: 'Véhicule mis à jour avec succès' })
  @ApiResponse({ status: 404, description: 'Véhicule non trouvé' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateVehicleDto: UpdateVehicleDto,
  ) {
    return this.vehiclesService.update(id, updateVehicleDto);
  }

  @Delete(':id')
  @Roles(...WRITE_ROLES)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un véhicule' })
  @ApiResponse({ status: 204, description: 'Véhicule supprimé avec succès' })
  @ApiResponse({ status: 404, description: 'Véhicule non trouvé' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.vehiclesService.remove(id);
  }

  // ── Lecture : tous les rôles admin ─────────────────────────────────────

  @Get()
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer tous les véhicules' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({ status: 200, description: 'Liste des véhicules récupérée avec succès' })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    if (page && limit) {
      return this.vehiclesService.findAllPaginated(Number(page), Number(limit));
    }
    return this.vehiclesService.findAll();
  }

  @Get(':id')
  @Roles(...READ_ROLES)
  @ApiOperation({ summary: 'Récupérer un véhicule par son ID' })
  @ApiResponse({ status: 200, description: 'Véhicule trouvé' })
  @ApiResponse({ status: 404, description: 'Véhicule non trouvé' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vehiclesService.findOne(id);
  }
}