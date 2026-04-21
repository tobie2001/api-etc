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
import { DriverDocsService } from './driver-docs.service';
import { CreateDriverDocDto } from './dto/create-driver-doc.dto';
import { UpdateDriverDocDto } from './dto/update-driver-doc.dto';
import { DriverDoc } from './entities/driver-doc.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Driver docs')
@Controller('driver-docs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DriverDocsController {
  constructor(private readonly driverDocsService: DriverDocsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new driver document submission (admin or legacy)',
  })
  @ApiResponse({ status: 201, description: 'Documents submitted', type: DriverDoc })
  create(@Body() dto: CreateDriverDocDto) {
    return this.driverDocsService.create(dto);
  }

  @Post('submit')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit document(s) for a mission (driver → admin)',
    description:
      'Upsert: creates or updates the doc for (missionId, driverId). interchange: append image URL(s). deliveryNoteLink: set bordereau URL.',
  })
  @ApiResponse({ status: 201, description: 'Documents submitted or updated', type: DriverDoc })
  submit(@Body() dto: CreateDriverDocDto) {
    return this.driverDocsService.submit(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all driver document submissions (admin)' })
  @ApiQuery({ name: 'missionId', required: false, type: String })
  @ApiQuery({ name: 'driverId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'List of submissions', type: [DriverDoc] })
  findAll(
    @Query('missionId') missionId?: string,
    @Query('driverId') driverId?: string,
  ) {
    return this.driverDocsService.findAll(missionId, driverId);
  }

  @Get('by-mission-driver/:missionId/:driverId')
  @ApiOperation({ summary: 'Get documents for a given mission and driver' })
  @ApiParam({ name: 'missionId' })
  @ApiParam({ name: 'driverId' })
  @ApiResponse({ status: 200, description: 'Submission if exists' })
  findByMissionAndDriver(
    @Param('missionId', ParseUUIDPipe) missionId: string,
    @Param('driverId', ParseUUIDPipe) driverId: string,
  ) {
    return this.driverDocsService.findByMissionAndDriver(missionId, driverId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one submission by ID' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Submission found', type: DriverDoc })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverDocsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a document submission' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Updated', type: DriverDoc })
  @ApiResponse({ status: 404, description: 'Not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDriverDocDto,
  ) {
    return this.driverDocsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a document submission' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 204, description: 'Deleted' })
  @ApiResponse({ status: 404, description: 'Not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverDocsService.remove(id);
  }
}
