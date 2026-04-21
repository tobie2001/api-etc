import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from '../user/entities/user.entity';
import { CustomerProfile } from './entities/customer-profile.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerResponseDto } from './dto/customer-response.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CustomerProfile)
    private readonly profileRepository: Repository<CustomerProfile>,
    private readonly mailService: MailService,
  ) {}

  private toResponse(user: User, profile: CustomerProfile): CustomerResponseDto {
    return {
      id: user.id,
      particulier: user.nom,
      portable: user.phone ?? '',
      email: user.email,
      adresse: profile.adresse,
      pays: profile.pays,
      ville: profile.ville,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async create(createCustomerDto: CreateCustomerDto): Promise<CustomerResponseDto> {
    const existing = await this.userRepository.findOne({
      where: { email: createCustomerDto.email },
    });
    if (existing) {
      throw new ConflictException('Un client avec cet email existe déjà');
    }
    const user = this.userRepository.create({
      role: UserRole.CUSTOMER,
      nom: createCustomerDto.particulier,
      prenom: null,
      email: createCustomerDto.email,
      phone: createCustomerDto.portable,
    });
    const savedUser = await this.userRepository.save(user);
    const profile = this.profileRepository.create({
      userId: savedUser.id,
      adresse: createCustomerDto.adresse,
      pays: createCustomerDto.pays,
      ville: createCustomerDto.ville,
    });
    const savedProfile = await this.profileRepository.save(profile);
    return this.toResponse(savedUser, savedProfile);
  }

  async findAll(): Promise<CustomerResponseDto[]> {
    const users = await this.userRepository.find({
      where: { role: UserRole.CUSTOMER },
      relations: ['customerProfile'],
      order: { createdAt: 'DESC' },
    });
    return users
      .filter((u) => u.customerProfile)
      .map((u) => this.toResponse(u, u.customerProfile as CustomerProfile));
  }

  async findOne(id: string): Promise<CustomerResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.CUSTOMER },
      relations: ['customerProfile'],
    });
    if (!user || !user.customerProfile) {
      throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
    }
    return this.toResponse(user, user.customerProfile as CustomerProfile);
  }

  async findByEmail(email: string): Promise<CustomerResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email, role: UserRole.CUSTOMER },
      relations: ['customerProfile'],
    });
    if (!user || !user.customerProfile) {
      throw new NotFoundException(`Client avec l'email ${email} non trouvé`);
    }
    return this.toResponse(user, user.customerProfile as CustomerProfile);
  }

  async findByVille(ville: string): Promise<CustomerResponseDto[]> {
    const profiles = await this.profileRepository.find({
      where: { ville },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    return profiles.map((p) => this.toResponse(p.user, p));
  }

  async findByPays(pays: string): Promise<CustomerResponseDto[]> {
    const profiles = await this.profileRepository.find({
      where: { pays },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    return profiles.map((p) => this.toResponse(p.user, p));
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<CustomerResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.CUSTOMER },
      relations: ['customerProfile'],
    });
    if (!user || !user.customerProfile) {
      throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
    }
    if (updateCustomerDto.email && updateCustomerDto.email !== user.email) {
      const existing = await this.userRepository.findOne({
        where: { email: updateCustomerDto.email },
      });
      if (existing) {
        throw new ConflictException('Un client avec cet email existe déjà');
      }
    }
    if (updateCustomerDto.particulier != null) user.nom = updateCustomerDto.particulier;
    if (updateCustomerDto.portable != null) user.phone = updateCustomerDto.portable;
    if (updateCustomerDto.email != null) user.email = updateCustomerDto.email;
    await this.userRepository.save(user);
    const profile = user.customerProfile as CustomerProfile;
    if (updateCustomerDto.adresse != null) profile.adresse = updateCustomerDto.adresse;
    if (updateCustomerDto.pays != null) profile.pays = updateCustomerDto.pays;
    if (updateCustomerDto.ville != null) profile.ville = updateCustomerDto.ville;
    await this.profileRepository.save(profile);
    return this.toResponse(user, profile);
  }

  async remove(id: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.CUSTOMER },
    });
    if (!user) {
      throw new NotFoundException(`Client avec l'ID ${id} non trouvé`);
    }
    await this.userRepository.remove(user);
  }

  async count(): Promise<number> {
    return this.userRepository.count({ where: { role: UserRole.CUSTOMER } });
  }

  // ── Étape 1 : envoyer code 4 chiffres par email ────────────────────────

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({
      where: { email, role: UserRole.CUSTOMER },
    });

    const genericMessage = 'Si un compte existe avec cet email, un code de vérification a été envoyé.';

    if (!user) {
      return { message: genericMessage };
    }

    // Code 4 chiffres
    const rawCode = Math.floor(1000 + Math.random() * 9000).toString();

    // Hasher avant stockage
    const hashedCode = crypto.createHash('sha256').update(rawCode).digest('hex');

    // Expiration : 15 minutes
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.userRepository.update(user.id, {
      resetPasswordToken: hashedCode,
      resetPasswordExpires: expiresAt,
    });

    await this.mailService.sendMail({
      to: user.email,
      subject: 'Code de vérification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px;
                    border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #02618E; margin-bottom: 8px;">Code de vérification</h2>
          <p style="color: #475569;">
            Vous avez demandé à réinitialiser votre mot de passe.
          </p>
          <p style="color: #475569;">
            Saisissez ce code dans l'application :
          </p>
          <div style="background: #f1f5f9; border-radius: 8px; padding: 24px;
                      text-align: center; margin: 24px 0;">
            <code style="font-size: 48px; font-weight: bold;
                         letter-spacing: 16px; color: #02618E;">${rawCode}</code>
          </div>
          <p style="color: #64748b; font-size: 13px;">
            Ce code expire dans <strong>15 minutes</strong>.
          </p>
          <p style="color: #64748b; font-size: 13px;">
            Si vous n'avez pas fait cette demande, ignorez cet email.
          </p>
        </div>
      `,
      text: `Votre code de vérification : ${rawCode}\n\nCe code expire dans 15 minutes.`,
    });

    return { message: genericMessage };
  }

  // ── Étape 2 : vérifier le code 4 chiffres ─────────────────────────────

  async verifyCode(code: string): Promise<{ message: string; token: string }> {
    const hashedCode = crypto.createHash('sha256').update(code.trim()).digest('hex');

    const user = await this.userRepository.findOne({
      where: { resetPasswordToken: hashedCode, role: UserRole.CUSTOMER },
    });

    if (!user) {
      throw new BadRequestException('Code invalide ou expiré');
    }

    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      await this.userRepository.update(user.id, {
        resetPasswordToken: null,
        resetPasswordExpires: null,
      });
      throw new BadRequestException('Code expiré. Veuillez faire une nouvelle demande.');
    }

    // Générer un token temporaire pour autoriser le changement de mot de passe
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.userRepository.update(user.id, {
      resetPasswordToken: hashedResetToken,
      resetPasswordExpires: expiresAt,
    });

    return {
      message: 'Code vérifié avec succès.',
      token: resetToken,
    };
  }

  // ── Étape 3 : créer le nouveau mot de passe ────────────────────────────

  async resetPasswordWithToken(
    token: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const hashedToken = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const user = await this.userRepository.findOne({
      where: { resetPasswordToken: hashedToken, role: UserRole.CUSTOMER },
    });

    if (!user) {
      throw new BadRequestException('Session expirée. Veuillez recommencer.');
    }

    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      await this.userRepository.update(user.id, {
        resetPasswordToken: null,
        resetPasswordExpires: null,
      });
      throw new BadRequestException('Session expirée. Veuillez recommencer.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await this.userRepository.update(user.id, {
      passwordHash,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    return { message: 'Mot de passe modifié avec succès.' };
  }
}