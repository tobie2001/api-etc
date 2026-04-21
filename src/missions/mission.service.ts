import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Mission } from './entities/mission.entity';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { AdminNotificationsService } from '../notifications/admin-notifications.service';

@Injectable()
export class MissionService {
  constructor(
    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>,
    private readonly notificationsService: NotificationsService,
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  async create(createMissionDto: CreateMissionDto): Promise<Mission> {
    if (createMissionDto.driverId) {
      const existingCount = await this.missionRepository.count({
        where: {
          driverId: createMissionDto.driverId,
          status: Not('TERMINEE'),
        },
      });
      if (existingCount > 0) {
        throw new ConflictException(
          "Ce chauffeur a déjà une mission en attente ou en cours. Terminez-la avant d'en attribuer une nouvelle.",
        );
      }
    }

    if (createMissionDto.orderId) {
      const existingForOrder = await this.missionRepository.count({
        where: {
          orderId: createMissionDto.orderId,
        },
      });
      if (existingForOrder > 0) {
        throw new ConflictException(
          'Une mission est déjà liée à cette commande.',
        );
      }
    }

    const initialStatus: 'EN_ATTENTE' | 'EN_COURS' | 'TERMINEE' =
      createMissionDto.status ?? (createMissionDto.driverId ? 'EN_COURS' : 'EN_ATTENTE');

    const mission = this.missionRepository.create({
      ...createMissionDto,
      status: initialStatus,
      DateLivraison: new Date(createMissionDto.DateLivraison),
    });
    const saved = await this.missionRepository.save(mission);

    if (saved.driverId) {
      const title = 'Nouvelle mission';
      const body = `Une nouvelle mission (${saved.typeMarchandise}) vous est confiée de ${saved.depart} à ${saved.destination}.`;
      this.notificationsService
        .create({
          customerId: saved.driverId,
          title,
          body,
        })
        .catch(() => {});
    }

    return saved;
  }

  async findAll(driverId?: string): Promise<Mission[]> {
    const where = driverId ? { driverId } : {};
    return await this.missionRepository.find({
      where,
      relations: ['driver', 'customer', 'order'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Mission> {
    const mission = await this.missionRepository.findOne({
      where: { id },
      relations: ['driver', 'customer', 'order'],
    });

    if (!mission) {
      throw new NotFoundException(`Mission avec l'ID ${id} non trouvée`);
    }

    return mission;
  }

  async update(id: string, updateMissionDto: UpdateMissionDto): Promise<Mission> {
    const mission = await this.findOne(id);
    const previousStatus = mission.status;
    const toAssign = { ...updateMissionDto } as Record<string, unknown>;
    if (updateMissionDto.DateLivraison) {
      toAssign.DateLivraison = new Date(updateMissionDto.DateLivraison);
    }
    Object.assign(mission, toAssign);
    const saved = await this.missionRepository.save(mission);

    // Quand la mission passe en cours, notifier le chauffeur (app driver)
    if (
      updateMissionDto.status === 'EN_COURS' &&
      previousStatus !== 'EN_COURS' &&
      saved.driverId
    ) {
      const title = 'Mission en cours';
      const body = `Votre mission (${saved.typeMarchandise}) de ${saved.depart} à ${saved.destination} est maintenant en cours.`;
      this.notificationsService
        .create({
          customerId: saved.driverId,
          title,
          body,
        })
        .catch(() => {});
    }

    // Quand la mission passe terminée, fixer la date réelle de livraison + notifier le chauffeur ET le client
    if (
      updateMissionDto.status === 'TERMINEE' &&
      previousStatus !== 'TERMINEE'
    ) {
      if (!mission.actualDeliveryAt) {
        mission.actualDeliveryAt = new Date();
        await this.missionRepository.save(mission);
      }

      const title = 'Mission terminée';
      const bodyDriver = `Votre mission (${saved.typeMarchandise}) de ${saved.depart} à ${saved.destination} est terminée.`;

      const planned = saved.DateLivraison ? new Date(saved.DateLivraison) : null;
      const actual = mission.actualDeliveryAt ?? new Date();
      let timingInfo = '';
      if (planned) {
        const plannedDay = new Date(
          planned.getFullYear(),
          planned.getMonth(),
          planned.getDate(),
        ).getTime();
        const actualDay = new Date(
          actual.getFullYear(),
          actual.getMonth(),
          actual.getDate(),
        ).getTime();
        const diffDays = Math.round((actualDay - plannedDay) / (1000 * 60 * 60 * 24));
        if (diffDays < 0) {
          timingInfo = ` La livraison a été effectuée avec ${Math.abs(diffDays)} jour(s) d'avance.`;
        } else if (diffDays === 0) {
          timingInfo = ' La livraison a été effectuée à la date prévue.';
        } else {
          timingInfo = ` La livraison a été effectuée avec ${diffDays} jour(s) de retard.`;
        }
      }
      if (saved.driverId) {
        this.notificationsService
          .create({
            customerId: saved.driverId,
            title,
            body: bodyDriver + timingInfo,
          })
          .catch(() => {});
      }

      if (saved.customerId) {
        const bodyClient = `Votre livraison (${saved.typeMarchandise}) de ${saved.depart} à ${saved.destination} est terminée.${timingInfo}`;
        this.notificationsService
          .create({
            customerId: saved.customerId,
            title,
            body: bodyClient,
          })
          .catch(() => {});
      }
    }

    return saved;
  }

  async remove(id: string): Promise<void> {
    const mission = await this.findOne(id);
    await this.missionRepository.remove(mission);
  }

  async incrementInterchangeForDriver(
    id: string,
    driverId: string,
  ): Promise<Mission> {
    const mission = await this.findOne(id);
    if (!mission.driverId || mission.driverId !== driverId) {
      throw new NotFoundException(
        `Mission avec l'ID ${id} non trouvée pour ce chauffeur`,
      );
    }
    if (mission.interchangeCount >= 2) {
      return mission;
    }
    mission.interchangeCount += 1;
    const saved = await this.missionRepository.save(mission);

    // Notification admin : interchange envoyé pour une mission
    const merch = saved.typeMarchandise || 'mission';
    const route =
      saved.depart && saved.destination
        ? `${saved.depart} → ${saved.destination}`
        : saved.depart || saved.destination || '';

    const title = 'Mission – interchange envoyé';
    const body = route
      ? `Un interchange a été envoyé pour la mission "${merch}" (${route}).`
      : `Un interchange a été envoyé pour la mission "${merch}".`;

    this.adminNotificationsService
      .create(saved.orderId ?? saved.id, title, body)
      .catch(() => {});

    return saved;
  }

  async markDeliveryNoteSentForDriver(
    id: string,
    driverId: string,
  ): Promise<Mission> {
    const mission = await this.findOne(id);
    if (!mission.driverId || mission.driverId !== driverId) {
      throw new NotFoundException(
        `Mission avec l'ID ${id} non trouvée pour ce chauffeur`,
      );
    }
    if (!mission.deliveryNoteSent) {
      mission.deliveryNoteSent = true;
      const saved = await this.missionRepository.save(mission);

      // Notification admin : bordereau envoyé pour une mission
      const merch = saved.typeMarchandise || 'mission';
      const route =
        saved.depart && saved.destination
          ? `${saved.depart} → ${saved.destination}`
          : saved.depart || saved.destination || '';

      const title = 'Mission – bordereau envoyé';
      const body = route
        ? `Le bordereau a été envoyé pour la mission "${merch}" (${route}).`
        : `Le bordereau a été envoyé pour la mission "${merch}".`;

      this.adminNotificationsService
        .create(saved.orderId ?? saved.id, title, body)
        .catch(() => {});

      return saved;
    }
    return mission;
  }

  /**
   * Confirmation explicite d'une mission par le chauffeur (app driver).
   * Ne change pas le statut, mais envoie une notification côté admin.
   */
  async confirmByDriver(id: string, driverId: string): Promise<Mission> {
    const mission = await this.findOne(id);
    if (!mission.driverId || mission.driverId !== driverId) {
      throw new NotFoundException(
        `Mission avec l'ID ${id} non trouvée pour ce chauffeur`,
      );
    }

    // Si déjà confirmée, ne rien faire (idempotent)
    if (mission.driverConfirmed) {
      return mission;
    }


    // Créer une notification admin liée à cette mission (on réutilise orderId pour stocker l'ID de la mission)
    const driverName =
      mission.driver?.prenom || mission.driver?.nom
        ? `${mission.driver?.prenom ?? ''} ${mission.driver?.nom ?? ''}`.trim()
        : 'Un chauffeur';

    const merch = mission.typeMarchandise || 'mission';
    const route = mission.depart && mission.destination
      ? `${mission.depart} → ${mission.destination}`
      : mission.depart || mission.destination || '';

    const title = 'Mission confirmée';
    const body = route
      ? `${driverName} a confirmé la mission "${merch}" (${route}).`
      : `${driverName} a confirmé la mission "${merch}".`;

    await this.adminNotificationsService
      .create(mission.id, title, body)
      .catch(() => {});

    mission.driverConfirmed = true;
    return this.missionRepository.save(mission);
  }
}
