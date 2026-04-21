import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminNotificationsService } from './admin-notifications.service';
import { AdminNotification } from './entities/admin-notification.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Notifications Admin')
@Controller('notifications/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_USER, UserRole.USER)
@ApiBearerAuth()
export class AdminNotificationsController {
  constructor(private readonly adminNotificationsService: AdminNotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des notifications admin (nouvelles commandes, missions, incidents, etc.)' })
  @ApiResponse({ status: 200, description: 'Liste des notifications', type: [AdminNotification] })
  findAll() {
    return this.adminNotificationsService.findAll();
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Nombre de notifications admin non lues' })
  @ApiResponse({
    status: 200,
    description: 'Nombre total + répartition par type',
  })
  async getUnreadCount(): Promise<{ count: number; missions: number; orders: number; incidents: number }> {
    const { total, missions, orders, incidents } =
      await this.adminNotificationsService.getUnreadCountsByType();
    return { count: total, missions, orders, incidents };
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Marquer toutes les notifications admin comme lues' })
  @ApiResponse({ status: 200, description: 'Nombre de notifications marquées lues' })
  async markAllAsRead(): Promise<{ count: number }> {
    return this.adminNotificationsService.markAllAsRead();
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marquer une notification admin comme lue' })
  @ApiResponse({ status: 200, description: 'Notification mise à jour', type: AdminNotification })
  @ApiResponse({ status: 404, description: 'Notification non trouvée' })
  markAsRead(@Param('id') id: string) {
    return this.adminNotificationsService.markAsRead(id);
  }
}