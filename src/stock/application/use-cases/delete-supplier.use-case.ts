import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class DeleteSupplierUseCase {
  constructor(
    @Inject('ISupplierRepository')
    private readonly supplierRepository: ISupplierRepository,
    @Inject('IDeliveryLotRepository')
    private readonly deliveryLotRepository: IDeliveryLotRepository,
  ) {}

  async execute(supplierId: string): Promise<void> {
    // Find existing supplier
    const supplier = await this.supplierRepository.findById(supplierId);
    if (!supplier) {
      throw new BusinessRuleValidationException('Supplier not found');
    }

    // Check for associated delivery lots
    const deliveryLots = await this.deliveryLotRepository.findAll({
      supplierId,
    });

    if (deliveryLots.length > 0) {
      throw new BusinessRuleValidationException(
        'Cannot delete supplier with associated delivery lots',
      );
    }

    // Delete supplier
    await this.supplierRepository.delete(supplierId);
  }
}
