import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Order } from './entities/order.entity';
import { Projet } from '../projets/entities/projet.entity';
import { User } from '../user/entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { DriverDoc } from '../driver-docs/entities/driver-doc.entity';
import { Mission } from '../missions/entities/mission.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      User,
      Projet,
      DriverDoc,
      Mission, // ✅ ajouté
    ]),
    AuthModule,
    NotificationsModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}