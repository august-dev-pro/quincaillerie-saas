import { Inject, Injectable } from '@nestjs/common';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import {
  DeliveryLot,
  DeliveryStatus,
} from '../../domain/entities/delivery-lot.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { CreateDeliveryLotDto } from '../dtos/create-delivery-lot.dto';

@Injectable()
export class CreateDeliveryLotUseCase {
  constructor(
    @Inject('IDeliveryLotRepository')
    private readonly deliveryLotRepository: IDeliveryLotRepository,
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    @Inject('ISupplierRepository')
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async execute(dto: CreateDeliveryLotDto): Promise<DeliveryLot> {
    
    try {
      const product = await this.productRepository.findById(dto.productId);
      if (!product) {
        throw new BusinessRuleValidationException('Product not found');
      }

      // Validate supplier
      const supplier = await this.supplierRepository.findById(dto.supplierId);
      if (!supplier) {
        throw new BusinessRuleValidationException('Supplier not found');
      }

      // Create delivery lot entity
      const deliveryLot = DeliveryLot.create({
        reference: dto.reference,
        productId: dto.productId,
        supplierId: dto.supplierId,
        quantity: dto.quantity,
        unitPrice: dto.unitPrice,
        status: dto.status || DeliveryStatus.PENDING,
        invoiceNumber: dto.invoiceNumber,
        deliveryDate: dto.deliveryDate,
      });

      // Save delivery lot
      return this.deliveryLotRepository.create(deliveryLot);
    } catch (error) {
      console.log(error);
    }
    // Validate product
  }
}
