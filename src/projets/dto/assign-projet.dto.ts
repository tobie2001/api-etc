import { IsOptional, IsUUID, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AssignProjetDto {
  @ApiPropertyOptional({
    description: "ID de l'utilisateur (USER) à qui assigner le projet ; absent ou null pour désassigner",
  })
  @ValidateIf((o) => o.assignedToUserId != null && o.assignedToUserId !== '')
  @IsUUID()
  @IsOptional()
  assignedToUserId?: string | null;
}
