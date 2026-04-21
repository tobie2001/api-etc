import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Gateway WebSocket pour les notifications (admin + utilisateurs).
 * Utilise socket.io avec le namespace /notifications.
 */
@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    // Les apps mobiles (client / driver) peuvent passer userId dans auth ou query.
    const userId =
      (client.handshake.auth && (client.handshake.auth as any).userId) ||
      (client.handshake.query && (client.handshake.query as any).userId);
    if (typeof userId === 'string' && userId.trim() !== '') {
      client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    // Rien de spécial pour le moment
  }

  /**
   * Diffuse le résumé des notifications admin non lues à tous les clients connectés.
   */
  sendAdminUnreadSummary(summary: { total: number; missions: number; orders: number }) {
    if (!this.server) return;
    this.server.emit('admin_unread_summary', summary);
  }

  /**
   * Diffuse une nouvelle notification admin à tous les clients connectés.
   */
  sendAdminNotificationCreated(notification: unknown) {
    if (!this.server) return;
    this.server.emit('admin_notification_created', notification);
  }

  /**
   * Diffuse une notification utilisateur (client/driver) vers une room dédiée.
   */
  sendUserNotification(userId: string, notification: unknown) {
    if (!this.server || !userId) return;
    this.server.to(`user:${userId}`).emit('user_notification_created', notification);
  }

  /**
   * Diffuse le compteur de notifications non lues pour un utilisateur.
   */
  sendUserUnreadCount(userId: string, count: number) {
    if (!this.server || !userId) return;
    this.server.to(`user:${userId}`).emit('user_unread_count', { count });
  }
}


