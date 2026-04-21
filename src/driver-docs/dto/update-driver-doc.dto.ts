import { PartialType } from '@nestjs/swagger';
import { CreateDriverDocDto } from './create-driver-doc.dto';

export class UpdateDriverDocDto extends PartialType(CreateDriverDocDto) {}
