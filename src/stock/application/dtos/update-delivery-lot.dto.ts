import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsIn,
  IsString,
} from 'class-validator';

export class UpdateDeliveryLotDto {
  @ApiPropertyOptional({
    description: 'Nouvelle quantité de produits livrés',
    example: 120,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  quantity?: number;

  @ApiPropertyOptional({
    description: 'Nouveau prix unitaire',
    example: 16.5,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  unitPrice?: number;

  @ApiPropertyOptional({
    description: 'Statut du lot de livraison',
    example: 'PARTIAL',
    enum: ['PENDING', 'PARTIAL', 'COMPLETED', 'CANCELLED'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'PARTIAL', 'COMPLETED', 'CANCELLED'])
  status?: 'PENDING' | 'PARTIAL' | 'COMPLETED' | 'CANCELLED';

  @ApiPropertyOptional({
    description: 'Numéro de facture',
    example: 'FACT-2024-002',
  })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;
}
