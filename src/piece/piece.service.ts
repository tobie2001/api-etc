import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { CreatePieceDto } from './dto/create-piece.dto';
import { UpdatePieceDto } from './dto/update-piece.dto';
import { Piece } from './entities/piece.entity';

@Injectable()
export class PieceService {
  constructor(
    @InjectRepository(Piece)
    private pieceRepository: Repository<Piece>,
  ) {}

  async create(createPieceDto: CreatePieceDto): Promise<Piece> {
    try {
      const piece = this.pieceRepository.create(createPieceDto);
      return await this.pieceRepository.save(piece);
    } catch (error) {
      throw new BadRequestException('Erreur lors de la création de la pièce');
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{ data: Piece[]; total: number; page: number; lastPage: number }> {
    const skip = (page - 1) * limit;
    
    const where = search
      ? [
          { nom: Like(`%${search}%`) },
          { reference: Like(`%${search}%`) },
          { fournisseur: Like(`%${search}%`) },
        ]
      : {};

    const [data, total] = await this.pieceRepository.findAndCount({
      where,
      take: limit,
      skip,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Piece> {
    const piece = await this.pieceRepository.findOne({ where: { id } });
    
    if (!piece) {
      throw new NotFoundException(`Pièce avec l'ID ${id} non trouvée`);
    }
    
    return piece;
  }

  async update(id: string, updatePieceDto: UpdatePieceDto): Promise<Piece> {
    const piece = await this.findOne(id);
    
    Object.assign(piece, updatePieceDto);
    
    try {
      return await this.pieceRepository.save(piece);
    } catch (error) {
      throw new BadRequestException('Erreur lors de la mise à jour de la pièce');
    }
  }

  async remove(id: string): Promise<void> {
    const piece = await this.findOne(id);
    await this.pieceRepository.remove(piece);
  }

  async findByFournisseur(fournisseur: string): Promise<Piece[]> {
    return await this.pieceRepository.find({
      where: { fournisseur: Like(`%${fournisseur}%`) },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStock(id: string, quantity: number): Promise<Piece> {
    const piece = await this.findOne(id);
    piece.stock = quantity;
    return await this.pieceRepository.save(piece);
  }
}