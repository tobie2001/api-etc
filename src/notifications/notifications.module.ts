import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { PushToken } from './entities/push-token.entity';
import { AdminNotification } from './entities/admin-notification.entity';
import { UserNotification } from './entities/user-notification.entity';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { AdminNotificationsService } from './admin-notifications.service';
import { AdminNotificationsController } from './admin-notifications.controller';
import { UserNotificationsService } from './user-notifications.service';
import { UserNotificationsController } from './user-notifications.controller';
import { PushService } from './push.service';
import { NotificationsGateway } from './notifications.gateway';
import { User } from '../user/entities/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, PushToken, AdminNotification, UserNotification, User]),
    AuthModule,
  ],
  controllers: [NotificationsController, AdminNotificationsController, UserNotificationsController],
  providers: [
    NotificationsService,
    AdminNotificationsService,
    UserNotificationsService,
    PushService,
    NotificationsGateway,
  ],
  exports: [NotificationsService, AdminNotificationsService, UserNotificationsService, NotificationsGateway],
})
export class NotificationsModule {}
