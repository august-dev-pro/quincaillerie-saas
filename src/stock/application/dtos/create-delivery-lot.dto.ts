import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsPositive,
  IsOptional,
  IsEnum,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DeliveryStatus } from '../../domain/entities/delivery-lot.entity';

export class CreateDeliveryLotDto {
  @ApiProperty({
    description: 'Référence unique du lot de livraison',
    example: 'LOT-2024-001',
    minLength: 3,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  reference: string;

  @ApiProperty({
    description: 'Identifiant du produit',
    example: '3fe7b459-dcac-492d-9334-244f1fb214da',
    format: 'uuid',
  })
  @IsString()
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'Identifiant du fournisseur',
    example: '5f6ed5f4-c9be-4fa7-a056-a716136f7b60',
    format: 'uuid',
  })
  @IsString()
  @IsUUID()
  supplierId: string;

  @ApiProperty({
    description: 'Quantité de produits livrés',
    example: 100,
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({
    description: 'Prix unitaire du produit',
    example: 15.5,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  unitPrice: number;

  @ApiPropertyOptional({
    description: 'Statut de la livraison',
    enum: DeliveryStatus,
    default: DeliveryStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(DeliveryStatus)
  status?: DeliveryStatus;

  @ApiPropertyOptional({
    description: 'Numéro de facture',
    example: 'FACT-2024-001',
  })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @ApiProperty({
    description: 'Date de livraison prévue',
    example: '2025-01-07T10:00:00.000Z',
    pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$',
  })
  @Type(() => Date) 
  @IsDate()
  deliveryDate: Date;
}
