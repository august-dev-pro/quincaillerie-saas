import { ApiProperty } from '@nestjs/swagger';
import { ProductSoldDto } from 'src/sales/application/dtos/create-sale.dto';

export class CreateInvoiceDto {
  @ApiProperty({
    example: 'sale_12345',
    description: 'ID de la vente associée',
  })
  saleId: string;

  @ApiProperty({
    example: 'client_67890',
    description: 'ID du client',
    required: false,
    nullable: true,
  })
  clientId?: string | null;

  @ApiProperty({
    example: 500.75,
    description: 'Montant total net de la facture',
  })
  totalNet: number;

  @ApiProperty({
    example: 'credit_card',
    description: 'Méthode de paiement utilisée',
    enum: ['cash', 'credit_card', 'mobile_payment'],
  })
  paymentMethod: 'cash' | 'credit_card' | 'mobile_payment';

  @ApiProperty({ example: 300.0, description: 'Montant payé par le client' })
  amountPaid: number;

  @ApiProperty({
    example: 18.5,
    description: 'Montant de la taxe appliquée',
    required: false,
  })
  tax?: number;

  @ApiProperty({
    example: 20.0,
    description: 'Réduction appliquée à la facture',
    required: false,
  })
  discount?: number;
}
