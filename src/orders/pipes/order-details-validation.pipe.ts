import {
  PipeTransform,
  Injectable,
  BadRequestException,
  ArgumentMetadata,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { OrderType } from '../../common/enums/order-type.enum';
import { CreateOrderDto } from '../dto/create-order.dto';
import { DetailsLocationDto } from '../dto/details/details-location.dto';
import { DetailsPiecesDto } from '../dto/details/details-pieces.dto';
import { DetailsTransportDto } from '../dto/details/details-transport.dto';
import { DetailsTransitDto } from '../dto/details/details-transit.dto';

@Injectable()
export class OrderDetailsValidationPipe implements PipeTransform<CreateOrderDto> {
  async transform(
    value: CreateOrderDto,
    metadata: ArgumentMetadata,
  ): Promise<CreateOrderDto> {
    if (metadata.type !== 'body') return value;

    const orderType = value?.orderType;
    const details = value?.details;

    if (!orderType) return value;

    if (!details || typeof details !== 'object') {
      throw new BadRequestException({
        message: 'Validation failed',
        details: ['Le champ "details" est requis et doit être un objet selon le type de commande.'],
      });
    }

    const DetailsClass = this.getDetailsClass(orderType);
    if (!DetailsClass) return value;

    const instance = plainToInstance(DetailsClass as new () => object, details, {
      enableImplicitConversion: true,
    });
    const errors = await validate(instance, { whitelist: true });

    if (errors.length > 0) {
      const messages = this.flattenErrors(errors);
      throw new BadRequestException({
        message: `Structure "details" invalide pour le type ${orderType}.`,
        details: messages,
      });
    }

    return value;
  }

  private flattenErrors(errors: ValidationError[], prefix = ''): string[] {
    return errors.flatMap((e) => {
      const path = prefix ? `${prefix}.${e.property}` : e.property;
      const msgs = e.constraints
        ? Object.values(e.constraints).map((m) => `${path}: ${m}`)
        : [];
      if (e.children?.length) {
        return msgs.concat(this.flattenErrors(e.children, path));
      }
      return msgs;
    });
  }

  private getDetailsClass(orderType: OrderType) {
    switch (orderType) {
      case OrderType.LOCATION_VEHICULE:
        return DetailsLocationDto;
      case OrderType.PIECES:
        return DetailsPiecesDto;
      case OrderType.TRANSPORT:
        return DetailsTransportDto;
      case OrderType.TRANSIT:
        return DetailsTransitDto;
      default:
        return null;
    }
  }
}
