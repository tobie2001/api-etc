import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { PushService } from './push.service';
import { NotificationsGateway } from './notifications.gateway';

export interface CreateNotificationDto {
  customerId: string;
  orderId?: string | null;
  type?: NotificationType;
  title: string;
  body: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private readonly pushService: PushService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create({
      customerId: dto.customerId,
      orderId: dto.orderId ?? null,
      type: dto.type ?? NotificationType.ORDER_STATUS,
      title: dto.title,
      body: dto.body,
    });
    const saved = await this.notificationRepository.save(notification);

    // ✅ Récupérer le compteur AVANT d'envoyer le push
    const unread = await this.getUnreadCount(dto.customerId);

    // ✅ Passer le compteur au push (pour le badge)
    await this.pushService.sendToCustomer(
      dto.customerId,
      dto.title,
      dto.body,
      unread,
    );

    this.notificationsGateway.sendUserNotification(dto.customerId, saved);
    this.notificationsGateway.sendUserUnreadCount(dto.customerId, unread);

    return saved;
  }

  async findByCustomerId(customerId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { customerId },
      order: { createdAt: 'DESC' },
    });
  }

  async getUnreadCount(customerId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { customerId, readAt: IsNull() },
    });
  }

  async markAsRead(id: string, customerId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id, customerId },
    });
    if (!notification) {
      throw new NotFoundException('Notification non trouvee');
    }
    if (!notification.readAt) {
      notification.readAt = new Date();
      await this.notificationRepository.save(notification);
      const unread = await this.getUnreadCount(customerId);
      this.notificationsGateway.sendUserUnreadCount(customerId, unread);
    }
    return notification;
  }

  // ✅ Marquer TOUTES les notifications comme lues
  async markAllAsReadByCustomerId(customerId: string): Promise<number> {
    const result = await this.notificationRepository.update(
      { customerId, readAt: IsNull() },
      { readAt: new Date() },
    );

    const affected = result.affected ?? 0;

    if (affected > 0) {
      const unread = await this.getUnreadCount(customerId);
      this.notificationsGateway.sendUserUnreadCount(customerId, unread);
    }

    return affected;
  }

  async registerPushToken(customerId: string, expoPushToken: string): Promise<void> {
    return this.pushService.registerToken(customerId, expoPushToken);
  }
}