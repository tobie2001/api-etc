import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderService } from './order.service';
import { Order, OrderStatus } from './entities/order.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('OrderService', () => {
  let service: OrderService;
  let repository: Repository<Order>;

  const mockOrderRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockOrder: Order = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    particulier: 'Jean Dupont',
    service: 'Transport Maritime',
    marchandise: 'Containers',
    tonnage: 25.5,
    statut: OrderStatus.EN_ATTENTE,
    date: new Date('2024-02-15'),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: getRepositoryToken(Order),
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    repository = module.get<Repository<Order>>(getRepositoryToken(Order));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('devrait créer une nouvelle commande avec succès', async () => {
      const createOrderDto = {
        particulier: 'Jean Dupont',
        service: 'Transport Maritime',
        marchandise: 'Containers',
        tonnage: 25.5,
        statut: OrderStatus.EN_ATTENTE,
        date: '2024-02-15',
      };

      mockOrderRepository.create.mockReturnValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue(mockOrder);

      const result = await service.create(createOrderDto);

      expect(mockOrderRepository.create).toHaveBeenCalledWith({
        ...createOrderDto,
        statut: OrderStatus.EN_ATTENTE,
      });
      expect(mockOrderRepository.save).toHaveBeenCalledWith(mockOrder);
      expect(result).toEqual(mockOrder);
    });

    it('devrait utiliser le statut par défaut si non fourni', async () => {
      const createOrderDto = {
        particulier: 'Jean Dupont',
        service: 'Transport Maritime',
        marchandise: 'Containers',
        tonnage: 25.5,
        date: '2024-02-15',
      };

      mockOrderRepository.create.mockReturnValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue(mockOrder);

      await service.create(createOrderDto as any);

      expect(mockOrderRepository.create).toHaveBeenCalledWith({
        ...createOrderDto,
        statut: OrderStatus.EN_ATTENTE,
      });
    });
  });

  describe('findAll', () => {
    it('devrait retourner toutes les commandes', async () => {
      const orders = [mockOrder];
      mockOrderRepository.find.mockResolvedValue(orders);

      const result = await service.findAll();

      expect(mockOrderRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(orders);
    });
  });

  describe('findOne', () => {
    it('devrait retourner une commande par son ID', async () => {
      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await service.findOne(mockOrder.id);

      expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockOrder.id },
      });
      expect(result).toEqual(mockOrder);
    });

    it('devrait lever une NotFoundException si la commande n\'existe pas', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockOrder.id)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('devrait lever une BadRequestException pour un UUID invalide', async () => {
      await expect(service.findOne('invalid-uuid')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('devrait mettre à jour une commande existante', async () => {
      const updateOrderDto = {
        statut: OrderStatus.EN_COURS,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({
        ...mockOrder,
        ...updateOrderDto,
      });

      const result = await service.update(mockOrder.id, updateOrderDto);

      expect(result.statut).toEqual(OrderStatus.EN_COURS);
      expect(mockOrderRepository.save).toHaveBeenCalled();
    });

    it('devrait lever une NotFoundException si la commande n\'existe pas', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(mockOrder.id, { statut: OrderStatus.EN_COURS }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('devrait supprimer une commande existante', async () => {
      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.remove.mockResolvedValue(mockOrder);

      await service.remove(mockOrder.id);

      expect(mockOrderRepository.remove).toHaveBeenCalledWith(mockOrder);
    });

    it('devrait lever une NotFoundException si la commande n\'existe pas', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockOrder.id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByStatus', () => {
    it('devrait retourner les commandes filtrées par statut', async () => {
      const orders = [mockOrder];
      mockOrderRepository.find.mockResolvedValue(orders);

      const result = await service.findByStatus(OrderStatus.EN_ATTENTE);

      expect(mockOrderRepository.find).toHaveBeenCalledWith({
        where: { statut: OrderStatus.EN_ATTENTE },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(orders);
    });

    it('devrait lever une BadRequestException pour un statut invalide', async () => {
      await expect(service.findByStatus('INVALID_STATUS')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getStatistics', () => {
    it('devrait retourner les statistiques des commandes', async () => {
      const mockStats = [
        { statut: OrderStatus.EN_ATTENTE, count: '5' },
        { statut: OrderStatus.EN_COURS, count: '3' },
      ];

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockStats),
      };

      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getStatistics();

      expect(result).toEqual([
        { statut: OrderStatus.EN_ATTENTE, count: 5 },
        { statut: OrderStatus.EN_COURS, count: 3 },
      ]);
    });
  });
});
