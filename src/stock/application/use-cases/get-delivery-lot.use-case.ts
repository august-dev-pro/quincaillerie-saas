import { Inject, Injectable } from '@nestjs/common';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import {
  DeliveryLot,
  DeliveryStatus,
} from '../../domain/entities/delivery-lot.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class GetDeliveryLotUseCase {
  constructor(
    @Inject('IDeliveryLotRepository')
    private readonly deliveryLotRepository: IDeliveryLotRepository,
  ) {}
  async executeById(deliveryLotId: string): Promise<DeliveryLot> {
    const deliveryLot =
      await this.deliveryLotRepository.findById(deliveryLotId);
    if (!deliveryLot) {
      throw new BusinessRuleValidationException('Delivery lot not found');
    }
    return deliveryLot;
  }

  async executeAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      productId?: string;
      supplierId?: string;
      status?: DeliveryStatus;
      startDate?: Date;
      endDate?: Date;
    };
  }): Promise<DeliveryLot[]> {
    
    return this.deliveryLotRepository.findAll(options);
  }

  async executeDueLots(): Promise<DeliveryLot[]> {
    return this.deliveryLotRepository.findDueLots();
  }

  async executeLateLots(): Promise<DeliveryLot[]> {
    return this.deliveryLotRepository.findLateLots();
  }
}
