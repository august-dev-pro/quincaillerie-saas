import { Inject, Injectable } from '@nestjs/common';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import { DeliveryLot } from 'src/stock/domain/entities/delivery-lot.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { UpdateDeliveryLotDto } from '../dtos/update-delivery-lot.dto';

@Injectable()
export class UpdateDeliveryLotUseCase {
  constructor(
    @Inject('IDeliveryLotRepository')
    private readonly deliveryLotRepository: IDeliveryLotRepository,
  ) {}

  async execute(
    deliveryLotId: string,
    dto: UpdateDeliveryLotDto,
  ): Promise<DeliveryLot> {
    // Find existing delivery lot
    const existingDeliveryLot =
      await this.deliveryLotRepository.findById(deliveryLotId);
    if (!existingDeliveryLot) {
      throw new BusinessRuleValidationException('Delivery lot not found');
    }

    // Update delivery lot details
    if (dto.quantity !== undefined)
      existingDeliveryLot.updateQuantity(dto.quantity);
    if (dto.unitPrice !== undefined)
      existingDeliveryLot.updateUnitPrice(dto.unitPrice);
    if (dto.status !== undefined) {
      switch (dto.status) {
        case 'COMPLETED':
          existingDeliveryLot.markAsComplete(dto.invoiceNumber);
          break;
        case 'CANCELLED':
          existingDeliveryLot.cancel();
          break;
        case 'PARTIAL':
          // Assuming PARTIAL status requires additional logic
          existingDeliveryLot.markAsPartial();
          break;
      }
    }

    // Save updated delivery lot
    return this.deliveryLotRepository.update(existingDeliveryLot);
  }
}
