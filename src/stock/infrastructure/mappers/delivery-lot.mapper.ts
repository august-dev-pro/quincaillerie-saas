import { Injectable } from '@nestjs/common';
import {
  DeliveryLot,
  DeliveryStatus,
} from '../../domain/entities/delivery-lot.entity';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class DeliveryLotMapper {
  toPersistence(deliveryLot: DeliveryLot): any {
    const deliveryJson = deliveryLot.toJSON();
    return {
      id: deliveryJson.id,
      reference: deliveryJson.reference,
      productId: deliveryJson.productId,
      supplierId: deliveryJson.supplierId,
      quantity: deliveryJson.quantity,
      unitPrice: new Decimal(deliveryJson.unitPrice),
      status: deliveryJson.status,
      invoiceNumber: deliveryJson.invoiceNumber,
      deliveryDate: deliveryJson.deliveryDate,
    };
  }

  toDomain(record: any): DeliveryLot {
    return DeliveryLot.create({
      id: record.id,
      reference: record.reference,
      productId: record.productId,
      supplierId: record.supplierId,
      quantity: record.quantity,
      unitPrice: Number(record.unitPrice),
      status: record.status as DeliveryStatus,
      invoiceNumber: record.invoiceNumber,
      deliveryDate: record.deliveryDate,
    });
  }
}
