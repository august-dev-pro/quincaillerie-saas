import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Nom de la catégorie',
    example: 'Outillage Électrique',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Description détaillée de la catégorie',
    example: 'Tous les outils nécessitant une alimentation électrique',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Identifiant de la catégorie parente (optionnel)',
    example: 'uuid-de-la-categorie-parent',
    format: 'uuid',
  })
  @IsOptional()
  @IsString()
  parentId?: string;
}
