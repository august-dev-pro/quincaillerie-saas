import { Inject, Injectable } from '@nestjs/common';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import { DeliveryStatus } from '../../domain/entities/delivery-lot.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class DeleteDeliveryLotUseCase {
  constructor(
    @Inject('IDeliveryLotRepository')
    private readonly deliveryLotRepository: IDeliveryLotRepository,
  ) {}

  async execute(deliveryLotId: string): Promise<void> {
    // Find existing delivery lot
    const deliveryLot =
      await this.deliveryLotRepository.findById(deliveryLotId);
    if (!deliveryLot) {
      throw new BusinessRuleValidationException('Delivery lot not found');
    }

    // Only allow deletion of pending or cancelled lots
    if (deliveryLot.getStatus() === DeliveryStatus.COMPLETED) {
      throw new BusinessRuleValidationException(
        'Cannot delete completed delivery lot',
      );
    }

    // Delete delivery lot
    await this.deliveryLotRepository.delete(deliveryLotId);
  }
}
