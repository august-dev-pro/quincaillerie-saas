import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsNotEmpty,
} from 'class-validator';

export class UpdateCategoryDto {
  @ApiPropertyOptional({
    description: 'Nouveau nom de la catégorie',
    example: 'Outillage Électrique Avancé',
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    description: 'Nouvelle description de la catégorie',
    example: 'Outils électriques professionnels de haute performance',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'ID de la catégorie parente (null pour aucune)',
    example: 'uuid-categorie-parent',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  parentId?: string | null;

  @ApiPropertyOptional({
    description: "Statut d'activation de la catégorie",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
