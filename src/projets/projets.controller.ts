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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ProjetsService } from './projets.service';
import { CreateProjetDto } from './dto/create-projet.dto';
import { UpdateProjetDto } from './dto/update-projet.dto';
import { AssignProjetDto } from './dto/assign-projet.dto';
import { Projet } from './entities/projet.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('projets')
@ApiBearerAuth()
@Controller('projets')
export class ProjetsController {
  constructor(private readonly projetsService: ProjetsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Créer un projet (SUPER_USER uniquement)' })
  @ApiBody({ type: CreateProjetDto })
  @ApiResponse({ status: 201, description: 'Projet créé', type: Projet })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 403, description: 'Réservé au SUPER_USER' })
  create(@Body() createProjetDto: CreateProjetDto) {
    return this.projetsService.create(createProjetDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Liste des projets (USER = seulement ceux assignés)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Liste avec pagination' })
  findAll(
    @CurrentUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.projetsService.findAll(
      user,
      Number(page) || 1,
      Number(limit) || 10,
      search,
    );
  }

  @Get(':id/orders')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Commandes rattachées au projet' })
  @ApiParam({ name: 'id', description: 'ID du projet' })
  @ApiResponse({ status: 200, description: 'Liste des commandes du projet' })
  @ApiResponse({ status: 403, description: 'Projet non assigné à vous' })
  findOrdersByProject(@Param('id') id: string, @CurrentUser() user: User) {
    return this.projetsService.findOrdersByProject(id, user);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Détail d’un projet (USER = seulement si assigné)' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, type: Projet })
  @ApiResponse({ status: 403, description: 'Projet non assigné à vous' })
  @ApiResponse({ status: 404, description: 'Projet non trouvé' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.projetsService.findOne(id, user);
  }

  @Patch(':id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER)
  @ApiOperation({ summary: 'Assigner le projet à un USER (SUPER_USER uniquement)' })
  @ApiParam({ name: 'id', description: 'UUID du projet à assigner' })
  @ApiBody({ type: AssignProjetDto })
  @ApiResponse({ status: 200, type: Projet })
  @ApiResponse({ status: 403, description: 'Réservé au SUPER_USER' })
  @ApiResponse({ status: 404, description: 'Projet non trouvé' })
  assign(@Param('id') id: string, @Body() dto: AssignProjetDto) {
    return this.projetsService.assign(id, dto.assignedToUserId ?? null);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER)
  @ApiOperation({ summary: 'Modifier un projet (SUPER_USER uniquement)' })
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateProjetDto })
  @ApiResponse({ status: 200, type: Projet })
  @ApiResponse({ status: 403, description: 'Réservé au SUPER_USER' })
  @ApiResponse({ status: 404, description: 'Projet non trouvé' })
  update(@Param('id') id: string, @Body() updateProjetDto: UpdateProjetDto) {
    return this.projetsService.update(id, updateProjetDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un projet (SUPER_USER uniquement)' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 204 })
  @ApiResponse({ status: 403, description: 'Réservé au SUPER_USER' })
  @ApiResponse({ status: 404, description: 'Projet non trouvé' })
  remove(@Param('id') id: string) {
    return this.projetsService.remove(id);
  }
}
