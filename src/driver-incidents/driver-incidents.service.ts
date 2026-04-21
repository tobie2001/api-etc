import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DriverIncident } from './entities/driver-incident.entity';
import { CreateDriverIncidentDto } from './dto/create-driver-incident.dto';
import { UpdateDriverIncidentDto } from './dto/update-driver-incident.dto';
import { AdminNotificationsService } from '../notifications/admin-notifications.service';

@Injectable()
export class DriverIncidentsService {
  constructor(
    @InjectRepository(DriverIncident)
    private readonly incidentRepository: Repository<DriverIncident>,
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  async create(dto: CreateDriverIncidentDto): Promise<DriverIncident> {
    const incident = this.incidentRepository.create({
      driverId: dto.driverId,
      reason: dto.reason,
      stopDurationMinutes: dto.stopDurationMinutes,
      note: dto.note ?? null,
    });

    const savedIncident = await this.incidentRepository.save(incident);

    // Notification admin (avec diffusion socket via AdminNotificationsService)
    await this.adminNotificationsService.create(
      null,
      'Incident conducteur signalé',
      dto.reason
        ? `Incident signalé: ${dto.reason}${dto.stopDurationMinutes ? ` (${dto.stopDurationMinutes} min)` : ''}`
        : 'Un conducteur a signalé un incident.',
    );

    return savedIncident;
  }

  async findAll(driverId?: string): Promise<DriverIncident[]> {
    const where = driverId ? { driverId } : {};
    return this.incidentRepository.find({
      where,
      relations: ['driver'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<DriverIncident> {
    const incident = await this.incidentRepository.findOne({
      where: { id },
      relations: ['driver'],
    });
    if (!incident) {
      throw new NotFoundException(`Driver incident with ID ${id} not found`);
    }
    return incident;
  }

  async update(id: string, dto: UpdateDriverIncidentDto): Promise<DriverIncident> {
    const incident = await this.findOne(id);
    if (dto.reason != null) incident.reason = dto.reason;
    if (dto.stopDurationMinutes != null) incident.stopDurationMinutes = dto.stopDurationMinutes;
    if (dto.note !== undefined) incident.note = dto.note ?? null;
    if (dto.driverId != null) incident.driverId = dto.driverId;
    return this.incidentRepository.save(incident);
  }

  async remove(id: string): Promise<void> {
    const incident = await this.findOne(id);
    await this.incidentRepository.remove(incident);
  }
}