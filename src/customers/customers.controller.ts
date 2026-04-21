import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerResponseDto } from './dto/customer-response.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerForgotPasswordDto } from './dto/forgot-password.dto';
import { CustomerResetPasswordDto } from './dto/reset-password-token.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  // ── Routes publiques ───────────────────────────────────────────────────

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Étape 1 — Envoyer un code 4 chiffres par email' })
  @ApiResponse({ status: 200, description: 'Code envoyé si le compte existe' })
  forgotPassword(@Body() dto: CustomerForgotPasswordDto) {
    return this.customersService.forgotPassword(dto.email);
  }

  @Post('verify-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Étape 2 — Vérifier le code 4 chiffres' })
  verifyCode(@Body('code') code: string) {
    return this.customersService.verifyCode(code);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Étape 3 — Créer le nouveau mot de passe' })
  resetPasswordWithToken(@Body() dto: CustomerResetPasswordDto) {
    return this.customersService.resetPasswordWithToken(dto.token, dto.newPassword);
  }

  // ── Routes protégées admin ─────────────────────────────────────────────

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER, UserRole.USER)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Créer un nouveau client' })
  @ApiResponse({ status: 201, type: CustomerResponseDto })
  create(@Body() createCustomerDto: CreateCustomerDto): Promise<CustomerResponseDto> {
    return this.customersService.create(createCustomerDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER, UserRole.USER)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Récupérer tous les clients' })
  @ApiQuery({ name: 'ville', required: false })
  @ApiQuery({ name: 'pays', required: false })
  async findAll(
    @Query('ville') ville?: string,
    @Query('pays') pays?: string,
  ): Promise<CustomerResponseDto[]> {
    if (ville) return this.customersService.findByVille(ville);
    if (pays) return this.customersService.findByPays(pays);
    return this.customersService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER, UserRole.USER)
  @ApiBearerAuth()
  @Get('count')
  @ApiOperation({ summary: 'Compter le nombre total de clients' })
  async count(): Promise<{ count: number }> {
    const count = await this.customersService.count();
    return { count };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER, UserRole.USER)
  @ApiBearerAuth()
  @Get('email/:email')
  @ApiOperation({ summary: 'Récupérer un client par email' })
  findByEmail(@Param('email') email: string): Promise<CustomerResponseDto> {
    return this.customersService.findByEmail(email);
  }

  // ✅ GET :id — accessible par SUPER_USER, USER et le CUSTOMER lui-même
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un client par ID' })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  @ApiResponse({ status: 403, description: 'Accès refusé' })
  @ApiResponse({ status: 404, description: 'Client non trouvé' })
  findOne(@Param('id') id: string, @Request() req: any): Promise<CustomerResponseDto> {
    const me = req.user;
    // ✅ Un CUSTOMER ne peut voir que son propre profil
    if (
      me.role === UserRole.CUSTOMER &&
      me.sub !== id &&
      me.id !== id
    ) {
      throw new ForbiddenException('Accès refusé');
    }
    return this.customersService.findOne(id);
  }

  // ✅ PATCH :id — accessible par SUPER_USER, USER et le CUSTOMER lui-même
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un client' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  @ApiResponse({ status: 403, description: 'Accès refusé' })
  @ApiResponse({ status: 404, description: 'Client non trouvé' })
  update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
    @Request() req: any,
  ): Promise<CustomerResponseDto> {
    const me = req.user;
    // ✅ Un CUSTOMER ne peut modifier que son propre profil
    if (
      me.role === UserRole.CUSTOMER &&
      me.sub !== id &&
      me.id !== id
    ) {
      throw new ForbiddenException('Accès refusé');
    }
    return this.customersService.update(id, updateCustomerDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_USER, UserRole.USER)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un client' })
  remove(@Param('id') id: string): Promise<void> {
    return this.customersService.remove(id);
  }
}