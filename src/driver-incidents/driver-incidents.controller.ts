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
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DriverIncidentsService } from './driver-incidents.service';
import { CreateDriverIncidentDto } from './dto/create-driver-incident.dto';
import { UpdateDriverIncidentDto } from './dto/update-driver-incident.dto';
import { DriverIncident } from './entities/driver-incident.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Driver incidents')
@Controller('driver-incidents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DriverIncidentsController {
  constructor(private readonly driverIncidentsService: DriverIncidentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a driver incident (driver notifies an issue on route)' })
  @ApiResponse({ status: 201, description: 'Incident created', type: DriverIncident })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  create(@Body() dto: CreateDriverIncidentDto) {
    return this.driverIncidentsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all driver incidents, optionally by driver' })
  @ApiQuery({ name: 'driverId', required: false, type: String, description: 'Filter by driver UUID' })
  @ApiResponse({ status: 200, description: 'List of incidents', type: [DriverIncident] })
  findAll(@Query('driverId') driverId?: string) {
    return this.driverIncidentsService.findAll(driverId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one driver incident by ID' })
  @ApiParam({ name: 'id', description: 'Incident UUID' })
  @ApiResponse({ status: 200, description: 'Incident found', type: DriverIncident })
  @ApiResponse({ status: 404, description: 'Incident not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverIncidentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a driver incident' })
  @ApiParam({ name: 'id', description: 'Incident UUID' })
  @ApiResponse({ status: 200, description: 'Incident updated', type: DriverIncident })
  @ApiResponse({ status: 404, description: 'Incident not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDriverIncidentDto,
  ) {
    return this.driverIncidentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a driver incident' })
  @ApiParam({ name: 'id', description: 'Incident UUID' })
  @ApiResponse({ status: 204, description: 'Incident deleted' })
  @ApiResponse({ status: 404, description: 'Incident not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverIncidentsService.remove(id);
  }
}
