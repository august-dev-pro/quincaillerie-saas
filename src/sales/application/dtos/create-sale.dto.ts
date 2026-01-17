import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsEnum,
  IsOptional,
  IsDateString,
  ValidateNested,
  IsArray,
  ArrayMinSize,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { SaleTypeEnum } from 'src/sales/domain/enums/saleType.enum';

// Sous-DTO pour représenter un produit vendu
export class ProductSoldDto {
  /*   @ApiProperty({
    description: 'Identifiant du produit',
    example: 'uuid-produit',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  id: string; */

  @ApiProperty({
    description: 'Identifiant du produit',
    example: 'uuid-produit',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  /*   @ApiProperty({
    description: 'Identifiant de la vente associée',
    example: 'uuid-vente',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  saleId: string; */

  @ApiProperty({
    description: 'Quantité vendue',
    example: 3,
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  quantity: number;

  /*   @ApiProperty({
    description: 'nom du produit',
    example: 3,
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  name: string;

  @ApiProperty({
    description: 'montant total des produits',
    example: 3,
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  totalAmount: number; */

  @ApiProperty({
    description: 'Prix unitaire du produit',
    example: 50.25,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  price: number;
}

// DTO principal pour la création d'une vente
export class CreateSaleDto {
  /*   @ApiProperty({
    description: 'Identifiant de la quincaillerie',
    example: 'uuid-quincaillerie',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({
    description: 'Identifiant du caissier',
    example: 'uuid-caissier',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  cashierId: string; */

  /*  @ApiProperty({
    description: 'Date de la vente',
    example: '2025-01-14T10:00:00.000Z',
  })
  @IsDateString()
  @IsOptional() // Optionnel car une valeur par défaut est définie dans Prisma
  date?: string; */

  @ApiProperty({
    description: 'Montant total de la vente',
    example: 150.75,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  totalAmount: number;

  @ApiProperty({
    description: 'Type de vente',
    enum: SaleTypeEnum,
  })
  @IsEnum(SaleTypeEnum)
  @IsOptional()
  saleType?: SaleTypeEnum;

  @ApiProperty({
    description: 'Méthode de paiement',
    example: 'mobile_payment',
  })
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @ApiProperty({
    description: 'Statut de paiement',
    example: 'pending',
    enum: ['pending', 'complete', 'partial'],
  })
  @IsEnum(['pending', 'complete', 'partial'])
  paymentStatus: string;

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
        quantity: 2,
        price: 99.98999999999999,
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1) // Au moins un produit est requis
  @ValidateNested({ each: true })
  @Type(() => ProductSoldDto)
  products: ProductSoldDto[];

  @ApiProperty({
    description: 'Identifiant du client',
    example: 'uuid-client',
    format: 'uuid',
    required: false,
  })
  @IsString()
  @IsOptional() // Optionnel car clientId peut être null dans le modèle
  clientId?: string;

  @ApiProperty({
    description:
      'Tax applied to the sale, represented as a percentage of the total amount. Optional.',
    example: 15.5,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  tax?: number; // Taxes (in percentage)

  @ApiProperty({
    description: 'Discount applied to the sale as a fixed amount. Optional.',
    example: 34.5,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  discount?: number; // Discount (in amount)

  @ApiProperty({
    description:
      'Total amount paid by the customer. Required and cannot exceed the sale amount.',
    example: 150.75,
    required: true,
  })
  @IsNumber()
  @IsPositive()
  amountPaid: number; // Amount paid by the customer
}
