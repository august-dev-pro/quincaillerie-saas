import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import { Supplier } from 'src/stock/domain/entities/supplier.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class GetSupplierUseCase {
  constructor(
    @Inject('ISupplierRepository')
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async executeById(supplierId: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findById(supplierId);
    if (!supplier) {
      throw new BusinessRuleValidationException('Supplier not found');
    }
    return supplier;
  }

  async executeAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      isActive?: boolean;
    };
  }): Promise<Supplier[]> {
    return this.supplierRepository.findAll(options);
  }
}
