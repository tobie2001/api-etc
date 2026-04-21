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
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order } from './entities/order.entity';
import { OrderService } from './order.service';
import { ORDER_DETAILS_EXAMPLES } from './dto/order-details.schema';
import { OrderDetailsValidationPipe } from './pipes/order-details-validation.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Orders')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Créer une nouvelle commande' })
  @ApiBody({
    type: CreateOrderDto,
    description: 'Choisir un exemple selon le type de service. Remplacer customerId par l’UUID d’un client.',
    examples: {
      location: {
        summary: 'Location véhicule',
        value: {
          customerId: '123e4567-e89b-12d3-a456-426614174000',
          orderType: 'LOCATION_VEHICULE',
          date: '2024-03-01',
          details: ORDER_DETAILS_EXAMPLES.LOCATION_VEHICULE,
        },
      },
      pieces: {
        summary: 'Commande de pièces',
        value: {
          customerId: '123e4567-e89b-12d3-a456-426614174000',
          orderType: 'PIECES',
          date: '2024-03-01',
          details: ORDER_DETAILS_EXAMPLES.PIECES,
        },
      },
      transport: {
        summary: 'Service transport',
        value: {
          customerId: '123e4567-e89b-12d3-a456-426614174000',
          orderType: 'TRANSPORT',
          date: '2024-03-01',
          details: ORDER_DETAILS_EXAMPLES.TRANSPORT,
        },
      },
      transit: {
        summary: 'Service transit',
        value: {
          customerId: '123e4567-e89b-12d3-a456-426614174000',
          orderType: 'TRANSIT',
          date: '2024-03-01',
          details: ORDER_DETAILS_EXAMPLES.TRANSIT,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'La commande a été créée avec succès',
    type: Order,
  })
  @ApiResponse({
    status: 400,
    description: 'Données invalides',
  })
  create(@Body(OrderDetailsValidationPipe) createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer les commandes (filtrer par statut, client ou type)' })
  @ApiQuery({
    name: 'statut',
    required: false,
    description: 'Filtrer par statut',
    enum: ['En attente', 'En cours', 'Terminée'],
  })
  @ApiQuery({
    name: 'customerId',
    required: false,
    description: 'Filtrer par ID client (UUID)',
  })
  @ApiQuery({
    name: 'orderType',
    required: false,
    description: 'Filtrer par type de commande',
    enum: ['LOCATION_VEHICULE', 'PIECES', 'TRANSPORT', 'TRANSIT'],
  })
  @ApiResponse({
    status: 200,
    description: 'Liste des commandes (avec client)',
    type: [Order],
  })
  findAll(
    @Query('statut') statut?: string,
    @Query('customerId') customerId?: string,
    @Query('orderType') orderType?: string,
  ) {
    if (customerId) {
      return this.orderService.findByCustomerId(customerId);
    }
    if (orderType) {
      return this.orderService.findByOrderType(orderType);
    }
    if (statut) {
      return this.orderService.findByStatus(statut);
    }
    return this.orderService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une commande par son ID' })
  @ApiParam({
    name: 'id',
    description: 'ID de la commande',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Commande trouvée',
    type: Order,
  })
  @ApiResponse({
    status: 404,
    description: 'Commande non trouvée',
  })
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour une commande' })
  @ApiParam({
    name: 'id',
    description: 'ID de la commande',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateOrderDto })
  @ApiResponse({
    status: 200,
    description: 'Commande mise à jour avec succès',
    type: Order,
  })
  @ApiResponse({
    status: 404,
    description: 'Commande non trouvée',
  })
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une commande' })
  @ApiParam({
    name: 'id',
    description: 'ID de la commande',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'Commande supprimée avec succès',
  })
  @ApiResponse({
    status: 404,
    description: 'Commande non trouvée',
  })
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }
}