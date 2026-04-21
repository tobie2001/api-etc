import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { OrderModule } from './orders/order.module';
import { ProjetsModule } from './projets/projets.module';
import { DriversModule } from './drivers/drivers.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { CustomersModule } from './customers/customers.module';
import { PieceModule } from './piece/piece.module';
import { MissionModule } from './missions/mission.module';
import { DriverIncidentsModule } from './driver-incidents/driver-incidents.module';
import { DriverDocsModule } from './driver-docs/driver-docs.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'nest_crud_db',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: true,
      
      // Configuration SSL conditionnelle
      ssl: process.env.DB_HOST && process.env.DB_HOST !== 'localhost' ? {
        rejectUnauthorized: false
      } : false,
      
      extra: process.env.DB_HOST && process.env.DB_HOST !== 'localhost' ? {
        ssl: {
          rejectUnauthorized: false
        }
      } : {}
    }),
    MailModule,
    UserModule,
    AuthModule,
    SeedModule,
    OrderModule,
    NotificationsModule,
    ProjetsModule,
    DriversModule,
    DriverIncidentsModule,
    DriverDocsModule,
    VehiclesModule,
    CustomersModule,
    PieceModule,
    MissionModule,
  ],
})
export class AppModule {}