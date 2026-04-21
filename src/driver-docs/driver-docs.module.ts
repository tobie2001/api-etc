import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverDoc } from './entities/driver-doc.entity';
import { DriverDocsService } from './driver-docs.service';
import { DriverDocsController } from './driver-docs.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([DriverDoc]), AuthModule],
  controllers: [DriverDocsController],
  providers: [DriverDocsService],
  exports: [DriverDocsService],
})
export class DriverDocsModule {}
