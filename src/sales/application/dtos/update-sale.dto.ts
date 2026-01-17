import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsEnum,
  IsDateString,
  IsUUID,
  IsArray,
  ArrayMinSize,
  ValidateNested,
} from 'class-validator';
import { UniqueEntityID } from 'src/core/domain/value-objects/id.value-object';
import { ProductSoldDto } from './create-sale.dto';
import { Type } from 'class-transformer';

export class UpdateSaleDto {
  @ApiPropertyOptional({
    description: 'ID du caissier',
    example: 'uuid-nouveau-caissier',
    format: 'uuid',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  cashierId?: string;
  @ApiPropertyOptional({
    description: 'ID du quincaillerie',
    example: 'uuid-nouveau-quincaillerie',
    format: 'uuid',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  tenantId?: string;

  @ApiPropertyOptional({
    description: 'Nouveau montant total de la vente',
    example: 175.5,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  totalAmount?: number;

  @ApiPropertyOptional({
    description: 'Nouvelle méthode de paiement',
    example: 'Espèces',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({
    description: 'Nouveau statut de paiement',
    example: 'complete',
    enum: ['pending', 'complete', 'partial'],
  })
  @IsOptional()
  @IsEnum(['pending', 'complete', 'partial'])
  paymentStatus?: string;

  @ApiProperty({
    description: 'Liste des produits vendus',
    type: [ProductSoldDto],
    example: [
      {
        productId: 'uuid-produit-1',
        quantity: 2,
        price: 49.99,
      },
      {
        productId: 'uuid-produit-2',
        quantity: 1,
        price: 99.98999999999999,
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1) // Au moins un produit est requis
  @ValidateNested({ each: true })
  @Type(() => ProductSoldDto)
  products: ProductSoldDto[];

  @ApiPropertyOptional({
    description: 'ID du client',
    example: 'uuid-nouveau-client',
    format: 'uuid',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  clientId?: string;
}
