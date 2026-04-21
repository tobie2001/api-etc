import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';
import { DriverProfile } from './entities/driver-profile.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { DriverResponseDto } from './dto/driver-response.dto';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(DriverProfile)
    private readonly profileRepository: Repository<DriverProfile>,
  ) {}

  private toResponse(user: User, profile: DriverProfile): DriverResponseDto {
    return {
      id: user.id,
      nomComplet: user.nom,
      typePermis: profile.typePermis,
      competence: profile.competence ?? null,
      contact: user.phone ?? '',
      email: user.email,
      password: user.passwordHash,
      latitude: profile.latitude ?? null,
      longitude: profile.longitude ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async create(createDriverDto: CreateDriverDto): Promise<DriverResponseDto> {
    const existing = await this.userRepository.findOne({
      where: { email: createDriverDto.email },
    });
    if (existing) {
      throw new ConflictException('Un chauffeur avec cet email existe déjà');
    }

    const user = this.userRepository.create({
      role: UserRole.DRIVER,
      nom: createDriverDto.nomComplet,
      prenom: null,
      email: createDriverDto.email,
      phone: createDriverDto.contact,
    });

    if (createDriverDto.password) {
      user.passwordHash = await bcrypt.hash(createDriverDto.password, 10);
    }

    const savedUser = await this.userRepository.save(user);

    const profile = this.profileRepository.create({
      userId: savedUser.id,
      typePermis: createDriverDto.typePermis,
      competence: createDriverDto.competence ?? null,
      latitude: createDriverDto.latitude ?? null,
      longitude: createDriverDto.longitude ?? null,
    });
    const savedProfile = await this.profileRepository.save(profile);

    return this.toResponse(savedUser, savedProfile);
  }

  async findAll(): Promise<DriverResponseDto[]> {
    const users = await this.userRepository.find({
      where: { role: UserRole.DRIVER },
      relations: ['driverProfile'],
      order: { createdAt: 'DESC' },
    });
    return users
      .filter((u) => u.driverProfile)
      .map((u) => this.toResponse(u, u.driverProfile as DriverProfile));
  }

  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: DriverResponseDto[]; total: number; page: number; lastPage: number }> {
    const [users, total] = await this.userRepository.findAndCount({
      where: { role: UserRole.DRIVER },
      relations: ['driverProfile'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });
    const data = users
      .filter((u) => u.driverProfile)
      .map((u) => this.toResponse(u, u.driverProfile as DriverProfile));
    return { data, total, page, lastPage: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<DriverResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.DRIVER },
      relations: ['driverProfile'],
    });
    if (!user || !user.driverProfile) {
      throw new NotFoundException(`Chauffeur avec l'ID ${id} non trouvé`);
    }
    return this.toResponse(user, user.driverProfile as DriverProfile);
  }

  async findByEmail(email: string): Promise<DriverResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email, role: UserRole.DRIVER },
      relations: ['driverProfile'],
    });
    if (!user || !user.driverProfile) {
      throw new NotFoundException(`Chauffeur avec l'email ${email} non trouvé`);
    }
    return this.toResponse(user, user.driverProfile as DriverProfile);
  }

  async update(id: string, updateDriverDto: UpdateDriverDto): Promise<DriverResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.DRIVER },
      relations: ['driverProfile'],
    });
    if (!user || !user.driverProfile) {
      throw new NotFoundException(`Chauffeur avec l'ID ${id} non trouvé`);
    }

    if (updateDriverDto.email && updateDriverDto.email !== user.email) {
      const existing = await this.userRepository.findOne({
        where: { email: updateDriverDto.email },
      });
      if (existing) {
        throw new ConflictException('Un chauffeur avec cet email existe déjà');
      }
    }

    if (updateDriverDto.nomComplet != null) user.nom = updateDriverDto.nomComplet;
    if (updateDriverDto.contact != null) user.phone = updateDriverDto.contact;
    if (updateDriverDto.email != null) user.email = updateDriverDto.email;

    if (updateDriverDto.password) {
      user.passwordHash = await bcrypt.hash(updateDriverDto.password, 10);
    }

    await this.userRepository.save(user);

    const profile = user.driverProfile as DriverProfile;
    if (updateDriverDto.typePermis != null) profile.typePermis = updateDriverDto.typePermis;
    if (updateDriverDto.competence !== undefined) profile.competence = updateDriverDto.competence ?? null;
    if (updateDriverDto.latitude !== undefined) profile.latitude = updateDriverDto.latitude ?? null;
    if (updateDriverDto.longitude !== undefined) profile.longitude = updateDriverDto.longitude ?? null;
    await this.profileRepository.save(profile);

    return this.toResponse(user, profile);
  }

  async updatePosition(id: string, latitude: number, longitude: number): Promise<DriverResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.DRIVER },
      relations: ['driverProfile'],
    });
    if (!user || !user.driverProfile) {
      throw new NotFoundException(`Chauffeur avec l'ID ${id} non trouvé`);
    }
    const profile = user.driverProfile as DriverProfile;
    profile.latitude = latitude;
    profile.longitude = longitude;
    await this.profileRepository.save(profile);
    return this.toResponse(user, profile);
  }

  async findNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 10,
  ): Promise<DriverResponseDto[]> {
    const profiles = await this.profileRepository.find({
      where: {},
      relations: ['user'],
    });
    const withCoords = profiles.filter(
      (p) => p.latitude != null && p.longitude != null && p.user,
    );
    const inRadius = withCoords.filter((p) => {
      const dist = this.calculateDistance(
        latitude,
        longitude,
        Number(p.latitude),
        Number(p.longitude),
      );
      return dist <= radiusKm;
    });
    return inRadius.map((p) => this.toResponse(p.user, p));
  }

  async remove(id: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.DRIVER },
    });
    if (!user) {
      throw new NotFoundException(`Chauffeur avec l'ID ${id} non trouvé`);
    }
    await this.userRepository.remove(user);
  }

  async search(query: string): Promise<DriverResponseDto[]> {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.driverProfile', 'profile')
      .where('user.role = :role', { role: UserRole.DRIVER })
      .andWhere(
        '(user.nom ILIKE :q OR user.email ILIKE :q OR user.phone ILIKE :q OR profile.typePermis ILIKE :q)',
        { q: `%${query}%` },
      )
      .orderBy('user.createdAt', 'DESC')
      .getMany();
    return users
      .filter((u) => u.driverProfile)
      .map((u) => this.toResponse(u, u.driverProfile as DriverProfile));
  }

  // ── Reset mot de passe ──────────────────────────────────────────────────

  async resetPassword(id: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.DRIVER },
    });
    if (!user) {
      throw new NotFoundException(`Chauffeur avec l'ID ${id} non trouvé`);
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await this.userRepository.save(user);
    return { message: 'Mot de passe réinitialisé avec succès' };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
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

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }
}