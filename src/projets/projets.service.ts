import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProjetDto } from './dto/create-projet.dto';
import { UpdateProjetDto } from './dto/update-projet.dto';
import { Projet } from './entities/projet.entity';
import { User } from '../user/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { Order } from '../orders/entities/order.entity';
import { UserNotificationsService } from '../notifications/user-notifications.service';

@Injectable()
export class ProjetsService {
  constructor(
    @InjectRepository(Projet)
    private projetRepository: Repository<Projet>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private userNotificationsService: UserNotificationsService,
  ) {}

  async create(createProjetDto: CreateProjetDto): Promise<Projet> {
    try {
      const projet = this.projetRepository.create({
        projet: createProjetDto.projet,
        customerId: createProjetDto.customerId,
        assignedToUserId: createProjetDto.assignedToUserId ?? null,
      });
      return await this.projetRepository.save(projet);
    } catch (error) {
      throw new BadRequestException('Erreur lors de la création du projet');
    }
  }

  async findAll(
    currentUser: User,
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{ data: Projet[]; total: number; page: number; lastPage: number }> {
    const skip = (page - 1) * limit;
    const qb = this.projetRepository
      .createQueryBuilder('projet')
      .leftJoinAndSelect('projet.customer', 'customer')
      .leftJoinAndSelect('projet.assignedToUser', 'assignedToUser')
      .leftJoinAndSelect('projet.orders', 'orders')
      .leftJoinAndSelect('orders.customer', 'orderCustomer');

    if (currentUser.role === UserRole.USER) {
      qb.andWhere('projet.assignedToUserId = :userId', { userId: currentUser.id });
    }

    if (search) {
      qb.andWhere(
        '(projet.projet ILIKE :search OR customer.nom ILIKE :search OR assignedToUser.nom ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    qb.orderBy('projet.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, currentUser: User): Promise<Projet> {
    const projet = await this.projetRepository.findOne({
      where: { id },
      relations: ['customer', 'assignedToUser', 'orders', 'orders.customer'],
    });
    if (!projet) {
      throw new NotFoundException(`Projet avec l'ID ${id} non trouvé`);
    }
    if (currentUser.role === UserRole.USER && projet.assignedToUserId !== currentUser.id) {
      throw new ForbiddenException('Ce projet ne vous est pas assigné');
    }
    if (projet.orders && Array.isArray(projet.orders)) {
      (projet.orders as Order[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return projet;
  }

  async findOrdersByProject(projectId: string, currentUser: User): Promise<Order[]> {
    const projet = await this.findOne(projectId, currentUser);
    return this.orderRepository.find({
      where: { projectId: projet.id },
      relations: ['customer'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateProjetDto: UpdateProjetDto): Promise<Projet> {
    const projet = await this.projetRepository.findOne({ where: { id } });
    if (!projet) {
      throw new NotFoundException(`Projet avec l'ID ${id} non trouvé`);
    }
    Object.assign(projet, updateProjetDto);
    try {
      return await this.projetRepository.save(projet);
    } catch (error) {
      throw new BadRequestException('Erreur lors de la mise à jour du projet');
    }
  }

  async assign(id: string, assignedToUserId?: string | null): Promise<Projet> {
    const projet = await this.projetRepository.findOne({ where: { id } });
    if (!projet) {
      throw new NotFoundException(`Projet avec l'ID ${id} non trouvé`);
    }
    projet.assignedToUserId = assignedToUserId ?? null;
    const saved = await this.projetRepository.save(projet);
    if (assignedToUserId) {
      await this.userNotificationsService
        .create(
          assignedToUserId,
          'Projet assigné',
          `Le projet « ${projet.projet} » vous a été assigné.`,
          projet.id,
        )
        .catch(() => {});
    }
    return saved;
  }

  async remove(id: string): Promise<void> {
    const projet = await this.projetRepository.findOne({ where: { id } });
    if (!projet) {
      throw new NotFoundException(`Projet avec l'ID ${id} non trouvé`);
    }
    await this.projetRepository.remove(projet);
  }
}
