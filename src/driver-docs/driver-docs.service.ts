import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { DriverDoc } from './entities/driver-doc.entity';
import { CreateDriverDocDto } from './dto/create-driver-doc.dto';
import { UpdateDriverDocDto } from './dto/update-driver-doc.dto';

@Injectable()
export class DriverDocsService {
  constructor(
    @InjectRepository(DriverDoc)
    private readonly driverDocRepository: Repository<DriverDoc>,
  ) {}

  async create(dto: CreateDriverDocDto): Promise<DriverDoc> {
    const doc = this.driverDocRepository.create({
      missionId: dto.missionId ?? null,
      driverId: dto.driverId,
      interchange: dto.interchange ?? null,
      deliveryNoteLink: dto.deliveryNoteLink ?? null,
    });
    return this.driverDocRepository.save(doc);
  }

  /**
   * Soumission par le conducteur : crée ou met à jour le document pour (missionId, driverId).
   * - Si interchange fourni : ajoute les URL(s) au tableau existant (ou crée le tableau).
   * - Si deliveryNoteLink fourni : met à jour le lien du bordereau.
   */
  async submit(dto: CreateDriverDocDto): Promise<DriverDoc> {
    const missionId = dto.missionId ?? null;
    const existing = await this.driverDocRepository.findOne({
      where:
        missionId != null
          ? { missionId, driverId: dto.driverId }
          : { missionId: IsNull(), driverId: dto.driverId },
    });

    if (existing) {
      if (dto.interchange != null && dto.interchange.length > 0) {
        const current = Array.isArray(existing.interchange) ? existing.interchange : [];
        // On limite strictement à 2 interchanges par mission (côté stockage).
        existing.interchange = [...current, ...dto.interchange].slice(0, 2);
      }
      if (dto.deliveryNoteLink != null) {
        existing.deliveryNoteLink = dto.deliveryNoteLink;
      }
      return this.driverDocRepository.save(existing);
    }

    return this.create(dto);
  }

  async findAll(missionId?: string, driverId?: string): Promise<DriverDoc[]> {
    const where: { missionId?: string; driverId?: string } = {};
    if (missionId) where.missionId = missionId;
    if (driverId) where.driverId = driverId;
    return this.driverDocRepository.find({
      where,
      relations: ['mission', 'driver'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<DriverDoc> {
    const doc = await this.driverDocRepository.findOne({
      where: { id },
      relations: ['mission', 'driver'],
    });
    if (!doc) {
      throw new NotFoundException(`Driver doc with ID ${id} not found`);
    }
    return doc;
  }

  async findByMissionAndDriver(
    missionId: string,
    driverId: string,
  ): Promise<DriverDoc> {
    const doc = await this.driverDocRepository.findOne({
      where: { missionId, driverId },
      relations: ['mission', 'driver'],
    });
    if (!doc) {
      throw new NotFoundException(
        `No document submission found for this mission and driver`,
      );
    }
    return doc;
  }

  async update(id: string, dto: UpdateDriverDocDto): Promise<DriverDoc> {
    const doc = await this.findOne(id);
    if (dto.interchange != null) doc.interchange = dto.interchange;
    if (dto.deliveryNoteLink != null) doc.deliveryNoteLink = dto.deliveryNoteLink;
    if (dto.missionId != null) doc.missionId = dto.missionId;
    if (dto.driverId != null) doc.driverId = dto.driverId;
    return this.driverDocRepository.save(doc);
  }

  async remove(id: string): Promise<void> {
    const doc = await this.findOne(id);
    await this.driverDocRepository.remove(doc);
  }
}
