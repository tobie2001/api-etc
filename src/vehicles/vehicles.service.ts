import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
  ) {}

  /**
   * Créer un nouveau véhicule
   */
  async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    // Vérifier si l'immatriculation existe déjà
    const existingVehicleByImmat = await this.vehicleRepository.findOne({
      where: { immatriculation: createVehicleDto.immatriculation },
    });

    if (existingVehicleByImmat) {
      throw new ConflictException(
        'Un véhicule avec cette immatriculation existe déjà',
      );
    }

    // Vérifier si le numéro de châssis existe déjà
    const existingVehicleByChassis = await this.vehicleRepository.findOne({
      where: { numeroChassis: createVehicleDto.numeroChassis },
    });

    if (existingVehicleByChassis) {
      throw new ConflictException(
        'Un véhicule avec ce numéro de châssis existe déjà',
      );
    }

    // Vérifier si le numéro de boîtier GPS existe déjà (si renseigné)
    if (createVehicleDto.numeroBoitierGps) {
      const existingVehicleByGps = await this.vehicleRepository.findOne({
        where: { numeroBoitierGps: createVehicleDto.numeroBoitierGps },
      });

      if (existingVehicleByGps) {
        throw new ConflictException(
          'Un véhicule avec ce numéro de boîtier GPS existe déjà',
        );
      }
    }

    const vehicle = this.vehicleRepository.create(createVehicleDto);
    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Récupérer tous les véhicules
   */
  async findAll(): Promise<Vehicle[]> {
    return await this.vehicleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Récupérer tous les véhicules avec pagination
   */
  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: Vehicle[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    const [data, total] = await this.vehicleRepository.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  /**
   * Récupérer un véhicule par son ID
   */
  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
    });

    if (!vehicle) {
      throw new NotFoundException(`Véhicule avec l'ID ${id} non trouvé`);
    }

    return vehicle;
  }

  /**
   * Récupérer un véhicule par son immatriculation
   */
  async findByImmatriculation(immatriculation: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { immatriculation },
    });

    if (!vehicle) {
      throw new NotFoundException(
        `Véhicule avec l'immatriculation ${immatriculation} non trouvé`,
      );
    }

    return vehicle;
  }

  /**
   * Récupérer un véhicule par son numéro de châssis
   */
  async findByNumeroChassis(numeroChassis: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { numeroChassis },
    });

    if (!vehicle) {
      throw new NotFoundException(
        `Véhicule avec le numéro de châssis ${numeroChassis} non trouvé`,
      );
    }

    return vehicle;
  }

  /**
   * Mettre à jour un véhicule
   */
  async update(
    id: string,
    updateVehicleDto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Vérifier si l'immatriculation est modifiée et si elle existe déjà
    if (
      updateVehicleDto.immatriculation &&
      updateVehicleDto.immatriculation !== vehicle.immatriculation
    ) {
      const existingVehicle = await this.vehicleRepository.findOne({
        where: { immatriculation: updateVehicleDto.immatriculation },
      });

      if (existingVehicle) {
        throw new ConflictException(
          'Un véhicule avec cette immatriculation existe déjà',
        );
      }
    }

    // Vérifier si le numéro de châssis est modifié et s'il existe déjà
    if (
      updateVehicleDto.numeroChassis &&
      updateVehicleDto.numeroChassis !== vehicle.numeroChassis
    ) {
      const existingVehicle = await this.vehicleRepository.findOne({
        where: { numeroChassis: updateVehicleDto.numeroChassis },
      });

      if (existingVehicle) {
        throw new ConflictException(
          'Un véhicule avec ce numéro de châssis existe déjà',
        );
      }
    }

    // Vérifier si le numéro de boîtier GPS est modifié et s'il existe déjà
    if (
      updateVehicleDto.numeroBoitierGps &&
      updateVehicleDto.numeroBoitierGps !== vehicle.numeroBoitierGps
    ) {
      const existingVehicleGps = await this.vehicleRepository.findOne({
        where: { numeroBoitierGps: updateVehicleDto.numeroBoitierGps },
      });

      if (existingVehicleGps) {
        throw new ConflictException(
          'Un véhicule avec ce numéro de boîtier GPS existe déjà',
        );
      }
    }

    Object.assign(vehicle, updateVehicleDto);
    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Mettre à jour la position GPS d'un véhicule
   */
  async updatePosition(
    id: string,
    latitude: number,
    longitude: number,
  ): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    vehicle.latitude = latitude;
    vehicle.longitude = longitude;

    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Mettre à jour la position GPS d'un véhicule à partir de son numéro de boîtier GPS
   */
  async updatePositionByGpsBox(
    numeroBoitierGps: string,
    latitude: number,
    longitude: number,
  ): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { numeroBoitierGps },
    });

    if (!vehicle) {
      throw new NotFoundException(
        `Véhicule avec le boîtier GPS ${numeroBoitierGps} non trouvé`,
      );
    }

    vehicle.latitude = latitude;
    vehicle.longitude = longitude;

    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Récupérer les véhicules à proximité d'une position
   */
  async findNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 10,
  ): Promise<Vehicle[]> {
    // Formule de Haversine pour calculer la distance
    const vehicles = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .where('vehicle.latitude IS NOT NULL')
      .andWhere('vehicle.longitude IS NOT NULL')
      .getMany();

    return vehicles.filter((vehicle) => {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        vehicle.latitude,
        vehicle.longitude,
      );
      return distance <= radiusKm;
    });
  }

  /**
   * Supprimer un véhicule
   */
  async remove(id: string): Promise<void> {
    const vehicle = await this.findOne(id);
    await this.vehicleRepository.remove(vehicle);
  }

  /**
   * Simulation DEV : déplacer légèrement la position GPS d'un véhicule
   *
   * - Si le véhicule n'a pas encore de position, on part d'un point par défaut
   * - La nouvelle position suit une trajectoire circulaire déterministe en fonction du temps
   */
  async simulateRandomPosition(id: string): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Point de départ : position actuelle ou point par défaut (ex: Yaoundé)
    const defaultLat = 3.848;
    const defaultLng = 11.5021;

    const currentLat =
      vehicle.latitude !== null && vehicle.latitude !== undefined
        ? Number(vehicle.latitude)
        : defaultLat;
    const currentLng =
      vehicle.longitude !== null && vehicle.longitude !== undefined
        ? Number(vehicle.longitude)
        : defaultLng;

    // Trajectoire circulaire déterministe basée sur le temps (en secondes)
    const t = Date.now() / 1000;
    const radius = 0.02; // ~2 km d'amplitude
    const speed = 0.05; // vitesse angulaire
    const angle = t * speed;

    vehicle.latitude = currentLat + radius * Math.cos(angle);
    vehicle.longitude = currentLng + radius * Math.sin(angle);

    return await this.vehicleRepository.save(vehicle);
  }

  /**
   * Rechercher des véhicules
   */
  async search(query: string): Promise<Vehicle[]> {
    return await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .where('vehicle.immatriculation LIKE :query', { query: `%${query}%` })
      .orWhere('vehicle.nom LIKE :query', { query: `%${query}%` })
      .orWhere('vehicle.numeroChassis LIKE :query', { query: `%${query}%` })
      .getMany();
  }

  /**
   * Compter le nombre total de véhicules
   */
  async count(): Promise<number> {
    return await this.vehicleRepository.count();
  }

  /**
   * Calculer la distance entre deux points GPS (formule de Haversine)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convertir les degrés en radians
   */
  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }
}