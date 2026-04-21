import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Connexion (email + mot de passe)',
    description: 'Si forAdmin=true, seuls les rôles USER et SUPER_USER peuvent obtenir un token (interface admin).',
  })
  @ApiResponse({ status: 200, description: 'Token JWT et infos utilisateur' })
  @ApiResponse({ status: 401, description: 'Email/mot de passe incorrect ou accès admin refusé (rôle non autorisé)' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Création de compte (client) – public, pas d\'authentification requise',
    security: [], // Pas de cadenas : route publique dans Swagger
  })
  @ApiResponse({ status: 201, description: 'Compte créé, token JWT et infos utilisateur' })
  @ApiResponse({ status: 409, description: 'Cet email existe déjà' })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Mot de passe oublié – envoi d\'un lien par email' })
  @ApiResponse({ status: 200, description: 'Message générique (email envoyé ou non pour sécurité)' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Réinitialiser le mot de passe avec le token reçu par email' })
  @ApiResponse({ status: 200, description: 'Mot de passe mis à jour' })
  @ApiResponse({ status: 400, description: 'Token invalide ou expiré' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Récupérer l\'utilisateur connecté' })
  @ApiResponse({ status: 200, description: 'Profil de l\'utilisateur connecté' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  getMe(@CurrentUser() user: User) {
    const { passwordHash: _, ...profile } = user;
    return profile;
  }
}
