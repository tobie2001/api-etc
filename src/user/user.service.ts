import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const user = this.userRepository.create({
        role: createUserDto.role,
        nom: createUserDto.nom,
        prenom: createUserDto.prenom ?? null,
        email: createUserDto.email,
        phone: createUserDto.phone ?? null,
      });
      if (createUserDto.password) {
        user.passwordHash = await bcrypt.hash(createUserDto.password, 10);
      }
      return await this.userRepository.save(user);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Cet email existe déjà');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findAll(role?: string): Promise<User[]> {
    const where = role ? { role: role as User['role'] } : undefined;
    const relations = role === 'CUSTOMER' ? ['customerProfile'] : undefined;
    return this.userRepository.find({
      where: where ?? {},
      relations: relations ?? [],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Utilisateur avec l'ID ${id} non trouvé`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async setPasswordResetToken(
    userId: string,
    hashedToken: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.userRepository.update(userId, {
      resetPasswordToken: hashedToken,
      resetPasswordExpires: expiresAt,
    });
  }

  async findUserByResetToken(hashedToken: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: {
        resetPasswordToken: hashedToken,
      },
    });
  }

  async clearPasswordReset(user: User): Promise<void> {
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await this.userRepository.save(user);
  }

  async setPassword(userId: string, passwordHash: string): Promise<void> {
    await this.userRepository.update(userId, {
      passwordHash,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });
  }

  async resetPassword(id: string, newPassword: string): Promise<{ message: string }> {
    await this.findOne(id);
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.setPassword(id, passwordHash);
    return { message: 'Mot de passe réinitialisé avec succès' };
  }
}