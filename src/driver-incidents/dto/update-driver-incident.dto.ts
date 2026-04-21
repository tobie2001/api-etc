import { PartialType } from '@nestjs/swagger';
import { CreateDriverIncidentDto } from './create-driver-incident.dto';

export class UpdateDriverIncidentDto extends PartialType(CreateDriverIncidentDto) {}
