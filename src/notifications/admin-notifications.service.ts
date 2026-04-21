import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { AdminNotification } from './entities/admin-notification.entity';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class AdminNotificationsService {
  constructor(
    @InjectRepository(AdminNotification)
    private readonly repo: Repository<AdminNotification>,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(orderId: string | null, title: string, body: string): Promise<AdminNotification> {
    const notif = this.repo.create({ orderId: orderId ?? null, title, body });
    const saved = await this.repo.save(notif);

    const summary = await this.getUnreadCountsByType();
    this.notificationsGateway.sendAdminNotificationCreated(saved);
    this.notificationsGateway.sendAdminUnreadSummary(summary);

    return saved;
  }

  async findAll(): Promise<AdminNotification[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Nombre de notifications non lues, avec répartition par type.
   * Types: missions, commandes, incidents.
   */
  async getUnreadCountsByType(): Promise<{ total: number; missions: number; orders: number; incidents: number }> {
    const unread = await this.repo.find({
      where: { readAt: IsNull() },
      order: { createdAt: 'DESC' },
    });

    let missions = 0;
    let orders = 0;
    let incidents = 0;

    for (const n of unread) {
      const title = (n.title || '').toLowerCase();
      if (title.includes('incident')) {
        incidents += 1;
      } else if (title.includes('mission')) {
        missions += 1;
      } else {
        orders += 1;
      }
    }

    return {
      total: unread.length,
      missions,
      orders,
      incidents,
    };
  }

  async getUnreadCount(): Promise<number> {
    const { total } = await this.getUnreadCountsByType();
    return total;
  }

  async markAsRead(id: string): Promise<AdminNotification> {
    const notif = await this.repo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException('Notification admin non trouvée');

    if (!notif.readAt) {
      notif.readAt = new Date();
      await this.repo.save(notif);

      const summary = await this.getUnreadCountsByType();
      this.notificationsGateway.sendAdminUnreadSummary(summary);
    }

    return notif;
  }

  async markAllAsRead(): Promise<{ count: number }> {
    const result = await this.repo.update(
      { readAt: IsNull() },
      { readAt: new Date() },
    );

    const summary = await this.getUnreadCountsByType();
    this.notificationsGateway.sendAdminUnreadSummary(summary);

    return { count: result.affected ?? 0 };
  }
}