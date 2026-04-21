import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { Notification } from './entities/notification.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { RegisterPushTokenDto } from './dto/register-push-token.dto';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('push-token')
  @ApiOperation({ summary: 'Enregistrer le token Expo Push du client (pour notifications push)' })
  @ApiResponse({ status: 201, description: 'Token enregistré' })
  @ApiResponse({ status: 400, description: 'Token invalide' })
  async registerPushToken(
    @CurrentUser() user: User,
    @Body() dto: RegisterPushTokenDto,
  ): Promise<{ ok: boolean }> {
    await this.notificationsService.registerPushToken(user.id, dto.expoPushToken);
    return { ok: true };
  }

  @Get()
  @ApiOperation({ summary: 'Liste des notifications du client connecté' })
  @ApiResponse({ status: 200, description: 'Liste des notifications', type: [Notification] })
  findAll(@CurrentUser() user: User) {
    return this.notificationsService.findByCustomerId(user.id);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Nombre de notifications non lues' })
  @ApiResponse({ status: 200, description: 'Nombre (number)' })
  async getUnreadCount(@CurrentUser() user: User): Promise<{ count: number }> {
    const count = await this.notificationsService.getUnreadCount(user.id);
    return { count };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marquer une notification comme lue' })
  @ApiResponse({ status: 200, description: 'Notification mise à jour', type: Notification })
  @ApiResponse({ status: 404, description: 'Notification non trouvée' })
  markAsRead(@Param('id') id: string, @CurrentUser() user: User) {
    return this.notificationsService.markAsRead(id, user.id);
  }

  // ✅ NOUVEAU : Marquer toutes les notifications comme lues
  @Patch('read-all')
  @ApiOperation({ summary: 'Marquer toutes les notifications comme lues' })
  @ApiResponse({ status: 200, description: 'Nombre de notifications marquées lues' })
  async markAllAsRead(@CurrentUser() user: User): Promise<{ ok: boolean; count: number }> {
    const count = await this.notificationsService.markAllAsReadByCustomerId(user.id);
    return { ok: true, count };
  }
}