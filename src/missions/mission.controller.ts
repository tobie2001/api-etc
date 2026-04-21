import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { Mission } from './entities/mission.entity';
import { MissionService } from './mission.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@ApiTags('Missions')
@Controller('missions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_USER, UserRole.USER, UserRole.DRIVER,UserRole.TRANSIT, UserRole.TRANSPORT )
@ApiBearerAuth()
export class MissionController {
  constructor(private readonly missionService: MissionService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Créer une nouvelle mission' })
  @ApiBody({ type: CreateMissionDto })
  @ApiResponse({
    status: 201,
    description: 'La mission a été créée avec succès',
    type: Mission,
  })
  @ApiResponse({
    status: 400,
    description: 'Données invalides',
  })
  create(@Body() createMissionDto: CreateMissionDto) {
    return this.missionService.create(createMissionDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lister toutes les missions',
    description: 'Optionnel: filtrer par driverId pour récupérer uniquement les missions d’un chauffeur.',
  })
  @ApiResponse({
    status: 200,
    description: 'Liste des missions',
    type: [Mission],
  })
  findAll(@Query('driverId') driverId?: string) {
    return this.missionService.findAll(driverId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une mission par son ID' })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Mission trouvée',
    type: Mission,
  })
  @ApiResponse({
    status: 404,
    description: 'Mission non trouvée',
  })
  findOne(@Param('id') id: string) {
    return this.missionService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier une mission' })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateMissionDto })
  @ApiResponse({
    status: 200,
    description: 'Mission mise à jour avec succès',
    type: Mission,
  })
  @ApiResponse({
    status: 404,
    description: 'Mission non trouvée',
  })
  update(@Param('id') id: string, @Body() updateMissionDto: UpdateMissionDto) {
    return this.missionService.update(id, updateMissionDto);
  }

  @Post(':id/interchange')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Incrémenter le nombre d'interchanges envoyés pour la mission en cours (côté chauffeur)",
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
  })
  @ApiResponse({
    status: 200,
    description: 'Mission mise à jour avec le nouveau compteur',
    type: Mission,
  })
  @Roles(UserRole.DRIVER)
  incrementInterchange(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.missionService.incrementInterchangeForDriver(id, user.id);
  }

  @Post(':id/delivery-note')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Marquer le bordereau comme envoyé pour la mission en cours (côté chauffeur)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
  })
  @ApiResponse({
    status: 200,
    description: 'Mission mise à jour avec bordereau envoyé',
    type: Mission,
  })
  @Roles(UserRole.DRIVER)
  markDeliveryNote(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.missionService.markDeliveryNoteSentForDriver(id, user.id);
  }

  @Post(':id/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Confirmer explicitement une mission assignée (côté chauffeur → notification admin)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
  })
  @ApiResponse({
    status: 200,
    description: 'Confirmation enregistrée',
    type: Mission,
  })
  @Roles(UserRole.DRIVER)
  confirmByDriver(@Param('id') id: string, @CurrentUser() user: User) {
    return this.missionService.confirmByDriver(id, user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une mission' })
  @ApiParam({
    name: 'id',
    description: 'ID de la mission',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'Mission supprimée avec succès',
  })
  @ApiResponse({
    status: 404,
    description: 'Mission non trouvée',
  })
  remove(@Param('id') id: string) {
    return this.missionService.remove(id);
  }
}
