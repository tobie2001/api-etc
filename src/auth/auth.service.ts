import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { MailService } from '../mail/mail.service';
import { UserRole, ADMIN_ROLES } from '../common/enums/user-role.enum';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

const RESET_TOKEN_EXPIRY_HOURS = 1;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userService.findByEmail(email);
    if (!user?.passwordHash) {
      return null;
    }
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    return isMatch ? user : null;
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string; user: Omit<User, 'passwordHash'> }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // Si la requête vient de l'interface admin, vérifier que le rôle est autorisé
    if (loginDto.forAdmin === true && !ADMIN_ROLES.includes(user.role)) {
      throw new UnauthorizedException(
        `Accès réservé à l’administration (rôles ${ADMIN_ROLES.join(', ')} uniquement).`,
      );
    }

    const payload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);
    const { passwordHash: _, ...userWithoutPassword } = user;
    return { access_token, user: userWithoutPassword };
  }

  /** Inscription (création compte client) – rôle CUSTOMER uniquement, pas d'auth requise. */
  async register(
    registerDto: RegisterDto,
  ): Promise<{ access_token: string; user: Omit<User, 'passwordHash'> }> {
    const user = await this.userService.create({
      role: UserRole.CUSTOMER,
      nom: registerDto.nomEntreprise,
      email: registerDto.email,
      phone: registerDto.phone ?? undefined,
      password: registerDto.password,
    });
    this.logger.log(`Compte CUSTOMER créé: ${user.email} (id: ${user.id})`);
    const payload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);
    const { passwordHash: _, ...userWithoutPassword } = user;
    return { access_token, user: userWithoutPassword };
  }

  /** Demande de réinitialisation : envoie un lien par email (ou log en dev). */
  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.userService.findByEmail(dto.email);
    const message =
      'Si un compte existe avec cet email, vous recevrez un lien pour réinitialiser votre mot de passe.';

    if (!user) return { message };
    if (!user.passwordHash) return { message };

    const plainToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(plainToken).digest('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + RESET_TOKEN_EXPIRY_HOURS);

    await this.userService.setPasswordResetToken(user.id, hashedToken, expiresAt);

    const baseUrl =
      this.configService.get<string>('FRONTEND_URL') ||
      this.configService.get<string>('RESET_PASSWORD_URL') ||
      'http://localhost:3000';
    const resetLink = `${baseUrl.replace(/\/$/, '')}/reset-password?token=${plainToken}`;

    const html = `
      <p>Bonjour ${user.prenom || user.nom},</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
      <p>Cliquez sur le lien ci-dessous (valide ${RESET_TOKEN_EXPIRY_HOURS}h) :</p>
      <p><a href="${resetLink}">Réinitialiser mon mot de passe</a></p>
      <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
    `;

    await this.mailService.sendMail({
      to: user.email,
      subject: 'Réinitialisation de votre mot de passe',
      html,
      text: `Réinitialisez votre mot de passe : ${resetLink}`,
    });

    return { message };
  }

  /** Réinitialisation du mot de passe avec le token reçu par email. */
  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const hashedToken = crypto.createHash('sha256').update(dto.token).digest('hex');
    const user = await this.userService.findUserByResetToken(hashedToken);

    if (!user) {
      throw new BadRequestException('Lien invalide ou expiré.');
    }
    if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      await this.userService.clearPasswordReset(user);
      throw new BadRequestException('Lien expiré. Veuillez refaire une demande.');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.userService.setPassword(user.id, passwordHash);

    return { message: 'Mot de passe mis à jour. Vous pouvez vous connecter.' };
  }
}