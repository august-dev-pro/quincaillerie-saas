import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsUrl,
  IsBoolean,
  IsUUID,
  Min,
} from 'class-validator';

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'Nouveau nom du produit',
    example: 'Marteau professionnel Premium',
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Nouvelle description du produit',
    example: 'Marteau de qualité supérieure avec manche ergonomique',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: "Nouveau prix d'achat",
    example: 26.5,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  purchasePrice?: number;

  @ApiPropertyOptional({
    description: 'Nouveau prix de vente',
    example: 52.99,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  sellingPrice?: number;

  @ApiPropertyOptional({
    description: 'Nouveau seuil de stock minimum',
    example: 15,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @ApiPropertyOptional({
    description: 'URL de la nouvelle image du produit',
    example: 'https://example.com/hammer-premium.jpg',
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: 'Nouvel identifiant de catégorie',
    example: 'uuid-nouvelle-categorie',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    description: "Statut d'activation du produit",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
