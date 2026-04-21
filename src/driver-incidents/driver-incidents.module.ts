import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverIncident } from './entities/driver-incident.entity';
import { DriverIncidentsService } from './driver-incidents.service';
import { DriverIncidentsController } from './driver-incidents.controller';
import { AuthModule } from '../auth/auth.module';
import { AdminNotification } from '../notifications/entities/admin-notification.entity';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DriverIncident, AdminNotification]),
    AuthModule,
    NotificationsModule,
  ],
  controllers: [DriverIncidentsController],
  providers: [DriverIncidentsService],
  exports: [DriverIncidentsService],
})
export class DriverIncidentsModule {}