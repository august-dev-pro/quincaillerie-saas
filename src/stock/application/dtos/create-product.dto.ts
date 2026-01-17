import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsUUID,
  IsOptional,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    description: 'Code SKU unique du produit',
    example: 'HAMMER-001',
    minLength: 3,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiProperty({
    description: 'Nom du produit',
    example: 'Marteau professionnel',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Description détaillée du produit',
    example: 'Marteau de qualité professionnelle, manche ergonomique',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: "Prix d'achat du produit",
    example: 25.5,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  purchasePrice: number;

  @ApiProperty({
    description: 'Prix de vente du produit',
    example: 49.99,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  sellingPrice: number;

  @ApiProperty({
    description: 'Quantité en stock',
    example: 50,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiPropertyOptional({
    description: 'Seuil de stock minimum',
    example: 10,
    minimum: 0,
    default: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @ApiPropertyOptional({
    description: "URL de l'image du produit",
    example: 'https://example.com/hammer.jpg',
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiProperty({
    description: 'Identifiant de la catégorie',
    example: 'uuid-de-la-categorie',
    format: 'uuid',
  })
  @IsString()
  @IsUUID()
  categoryId: string;
}
