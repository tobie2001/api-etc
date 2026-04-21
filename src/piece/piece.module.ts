import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PieceService } from './piece.service';
import { PieceController } from './piece.controller';
import { Piece } from './entities/piece.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Piece]), AuthModule],
  controllers: [PieceController],
  providers: [PieceService],
  exports: [PieceService],
})
export class PieceModule {}