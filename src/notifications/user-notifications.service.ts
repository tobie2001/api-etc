import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { UserNotification } from './entities/user-notification.entity';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class UserNotificationsService {
  constructor(
    @InjectRepository(UserNotification)
    private readonly repo: Repository<UserNotification>,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(
    userId: string,
    title: string,
    body: string,
    projectId?: string | null,
  ): Promise<UserNotification> {
    const notif = this.repo.create({ userId, title, body, projectId: projectId ?? null });
    const saved = await this.repo.save(notif);
    const unread = await this.getUnreadCount(userId);
    this.notificationsGateway.sendUserNotification(userId, saved);
    this.notificationsGateway.sendUserUnreadCount(userId, unread);
    return saved;
  }

  async findByUserId(userId: string): Promise<UserNotification[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.repo.count({
      where: { userId, readAt: IsNull() },
    });
  }

  async markAsRead(id: string, userId: string): Promise<UserNotification> {
    const notif = await this.repo.findOne({ where: { id } });
    if (!notif) throw new NotFoundException('Notification non trouvée');
    if (notif.userId !== userId) throw new ForbiddenException('Accès refusé');
    if (!notif.readAt) {
      notif.readAt = new Date();
      await this.repo.save(notif);
      const unread = await this.getUnreadCount(userId);
      this.notificationsGateway.sendUserUnreadCount(userId, unread);
    }
    return notif;
  }

  async markAllAsReadByUserId(userId: string): Promise<number> {
    const result = await this.repo.update(
      { userId, readAt: IsNull() },
      { readAt: new Date() },
    );
    const unread = await this.getUnreadCount(userId);
    this.notificationsGateway.sendUserUnreadCount(userId, unread);
    return result.affected ?? 0;
  }
}
