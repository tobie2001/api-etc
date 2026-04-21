import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus, StatusHistoryEntry } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { AdminNotificationsService } from '../notifications/admin-notifications.service';
import { OrderType } from '../common/enums/order-type.enum';
import { Projet } from '../projets/entities/projet.entity';
import { DriverDoc } from '../driver-docs/entities/driver-doc.entity';
import { Mission } from '../missions/entities/mission.entity';

const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  [OrderType.LOCATION_VEHICULE]: "Location d'engin",
  [OrderType.PIECES]:            'Commande de pièces',
  [OrderType.TRANSPORT]:         'Transport',
  [OrderType.TRANSIT]:           'Transit',
};

function toValidDate(input: unknown): Date | null {
  if (!input) return null;
  const d = new Date(input as string);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toHttpLink(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  if (!s) return null;
  return s.startsWith('http://') || s.startsWith('https://') ? s : null;
}

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Projet)
    private readonly projetRepository: Repository<Projet>,
    @InjectRepository(DriverDoc)
    private readonly driverDocRepository: Repository<DriverDoc>,
    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>,
    private readonly notificationsService: NotificationsService,
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    let projectId = createOrderDto.projectId ?? null;

    if (!projectId) {
      const typeLabel  = ORDER_TYPE_LABELS[createOrderDto.orderType] ?? createOrderDto.orderType;
      const dateLabel  =
        typeof createOrderDto.date === 'string'
          ? createOrderDto.date
          : new Date(createOrderDto.date).toISOString().split('T')[0];
      const projet = this.projetRepository.create({
        projet:           `${typeLabel} - ${dateLabel}`,
        customerId:       createOrderDto.customerId,
        assignedToUserId: null,
      });
      const savedProjet = await this.projetRepository.save(projet);
      projectId = savedProjet.id;
    }

    const order = this.orderRepository.create({
      customerId:    createOrderDto.customerId,
      orderType:     createOrderDto.orderType,
      statut:        createOrderDto.statut ?? OrderStatus.EN_ATTENTE,
      date:          new Date(createOrderDto.date),
      details:       createOrderDto.details ?? null,
      projectId,
      statusHistory: [],
    });

    const saved    = await this.orderRepository.save(order);
    const typeLabel = ORDER_TYPE_LABELS[saved.orderType] ?? saved.orderType;
    await this.adminNotificationsService.create(
      saved.id,
      'Nouvelle commande',
      `Commande #${saved.id.slice(0, 8)} (${typeLabel}) créée depuis l'application.`,
    );

    return this.findOne(saved.id);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['customer'],
      order:     { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where:     { id },
      relations: ['customer'],
    });
    if (!order) throw new NotFoundException(`Commande avec l'ID ${id} non trouvée`);
    return order;
  }

  /**
   * Résolution automatique du bordereau de réception :
   * 1) details.deliveryNoteLink déjà présent
   * 2) mission liée → driver_docs
   * 3) fallback legacy: driver_docs.missionId = order.id
   * 4) fallback legacy: driver_docs.missionId = order.projectId
   */
  private async resolveDeliveryNoteLink(order: Order): Promise<string | null> {
    const details = (order.details ?? {}) as Record<string, unknown>;
    const detailsLink = toHttpLink(details.deliveryNoteLink);
    if (detailsLink) return detailsLink;

    const mission = await this.missionRepository.findOne({ where: { orderId: order.id } });
    if (mission) {
      let doc: DriverDoc | null = null;
      if ((mission as any).driverId) {
        doc = await this.driverDocRepository.findOne({
          where: { missionId: mission.id, driverId: (mission as any).driverId },
          order: { createdAt: 'DESC' },
        });
      }
      if (!doc) {
        doc = await this.driverDocRepository.findOne({
          where: { missionId: mission.id },
          order: { createdAt: 'DESC' },
        });
      }
      const missionLink = toHttpLink(doc?.deliveryNoteLink);
      if (missionLink) return missionLink;
    }

    const legacyByOrder = await this.driverDocRepository.findOne({
      where: { missionId: order.id },
      order: { createdAt: 'DESC' },
    });
    if (toHttpLink(legacyByOrder?.deliveryNoteLink)) return toHttpLink(legacyByOrder!.deliveryNoteLink)!;

    if (order.projectId) {
      const legacyByProject = await this.driverDocRepository.findOne({
        where: { missionId: order.projectId },
        order: { createdAt: 'DESC' },
      });
      if (toHttpLink(legacyByProject?.deliveryNoteLink)) return toHttpLink(legacyByProject!.deliveryNoteLink)!;
    }

    return null;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order         = await this.findOne(id);
    const previousStatut = order.statut;

    const isNowEnCours =
      updateOrderDto.statut === OrderStatus.EN_COURS &&
      previousStatut !== OrderStatus.EN_COURS;

    const isNowTerminee =
      updateOrderDto.statut === OrderStatus.TERMINEE &&
      previousStatut !== OrderStatus.TERMINEE;

    // ── Appliquer les champs scalaires ───────────────────────────────────
    if (updateOrderDto.customerId != null) order.customerId = updateOrderDto.customerId;
    if (updateOrderDto.orderType  != null) order.orderType  = updateOrderDto.orderType;
    if (updateOrderDto.statut     != null) order.statut     = updateOrderDto.statut;
    if (updateOrderDto.date       != null) order.date       = new Date(updateOrderDto.date);
    if (updateOrderDto.projectId  !== undefined) order.projectId = updateOrderDto.projectId ?? null;

    // ── Merge details (ne pas écraser les clés existantes) ───────────────
    if (updateOrderDto.details !== undefined) {
      if (updateOrderDto.details === null) {
        order.details = null;
      } else {
        const current  = (order.details ?? {}) as Record<string, unknown>;
        const incoming = updateOrderDto.details as Record<string, unknown>;
        order.details  = { ...current, ...incoming };
      }
    }

    // ── Construire l'entrée d'historique si le statut a changé ───────────
    const statusChanged =
      updateOrderDto.statut != null && updateOrderDto.statut !== previousStatut;

    if (statusChanged) {
      const historyEntry: StatusHistoryEntry = {
        from:     updateOrderDto.statusFrom ?? previousStatut,
        to:       updateOrderDto.statut!,
        at:       new Date().toISOString(),
        proofUrl: updateOrderDto.statusProofUrl
          ? toHttpLink(updateOrderDto.statusProofUrl)
          : null,
        note:     updateOrderDto.statusNote?.trim() || null,
      };

      // Initialiser statusHistory si absent (migration sans valeur par défaut)
      if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
      order.statusHistory = [...order.statusHistory, historyEntry];
    }

    // ── Logique spécifique "Terminée" ────────────────────────────────────
    let timingInfo       = '';
    let deliveryNoteLink: string | null = null;

    if (isNowTerminee) {
      const now     = new Date();
      const details = (order.details ?? {}) as Record<string, any>;
      let planned: Date | null = null;

      if (order.orderType === OrderType.TRANSIT) {
        planned = toValidDate(details.datePrevue) ?? toValidDate(order.date);
        details.dateLivraison = now.toISOString();

      } else if (order.orderType === OrderType.TRANSPORT) {
        planned =
          toValidDate(details.datePrevue) ??
          toValidDate(details.dateLivraison) ??
          toValidDate(order.date);
        details.actualDeliveryAt = now.toISOString();

        // Résolution automatique du bordereau (driver_docs / mission)
        deliveryNoteLink = await this.resolveDeliveryNoteLink(order);
        if (deliveryNoteLink) details.deliveryNoteLink = deliveryNoteLink;

      } else if (
        order.orderType === OrderType.PIECES ||
        order.orderType === OrderType.LOCATION_VEHICULE
      ) {
        planned = toValidDate(details.datePrevue) ?? toValidDate(order.date);
        details.dateLivraison = now.toISOString();
      } else {
        planned = toValidDate(order.date);
      }

      order.details = details;

      if (planned) {
        const diff = Math.round(
          (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
           new Date(planned.getFullYear(), planned.getMonth(), planned.getDate()).getTime()) /
          (1000 * 60 * 60 * 24),
        );
        if      (diff < 0) timingInfo = ` La livraison a été effectuée avec ${Math.abs(diff)} jour(s) d'avance.`;
        else if (diff === 0) timingInfo = ' La livraison a été effectuée à la date prévue.';
        else                timingInfo = ` La livraison a été effectuée avec ${diff} jour(s) de retard.`;
      }
    }

    await this.orderRepository.save(order);

    // ── Notifications ────────────────────────────────────────────────────
    if (isNowEnCours) {
      const typeLabel = ORDER_TYPE_LABELS[order.orderType] ?? order.orderType;
      await this.notificationsService.create({
        customerId: order.customerId,
        orderId:    order.id,
        title:      'Commande en cours',
        body:       `Votre ${typeLabel} (commande #${order.id.slice(0, 8)}) est maintenant en cours. Vous pouvez suivre son avancement dans l'application.`,
      });
    }

    if (isNowTerminee) {
      const typeLabel = ORDER_TYPE_LABELS[order.orderType] ?? order.orderType;
      const baseBody  = `Votre ${typeLabel} (commande #${order.id.slice(0, 8)}) est terminée.${timingInfo}`;
      const notifBody =
        order.orderType === OrderType.TRANSPORT && deliveryNoteLink
          ? `${baseBody} Votre bordereau de réception est disponible : ${deliveryNoteLink}`
          : baseBody;

      await this.notificationsService.create({
        customerId: order.customerId,
        orderId:    order.id,
        title:      'Commande terminée',
        body:       notifBody,
      });
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
  }

  async findByStatus(statut: string): Promise<Order[]> {
    return this.orderRepository.find({
      where:     { statut: statut as Order['statut'] },
      relations: ['customer'],
      order:     { createdAt: 'DESC' },
    });
  }

  async findByCustomerId(customerId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where:     { customerId },
      relations: ['customer'],
      order:     { createdAt: 'DESC' },
    });
  }

  async findByOrderType(orderType: string): Promise<Order[]> {
    return this.orderRepository.find({
      where:     { orderType: orderType as Order['orderType'] },
      relations: ['customer'],
      order:     { createdAt: 'DESC' },
    });
  }
}