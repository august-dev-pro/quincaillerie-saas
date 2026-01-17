import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import { Supplier } from 'src/stock/domain/entities/supplier.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { UpdateSupplierDto } from '../dtos/update-supplier.dto';

@Injectable()
export class UpdateSupplierUseCase {
  constructor(
    @Inject('ISupplierRepository')
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async execute(supplierId: string, dto: UpdateSupplierDto): Promise<Supplier> {
    // Find existing supplier
    const existingSupplier = await this.supplierRepository.findById(supplierId);
    if (!existingSupplier) {
      throw new BusinessRuleValidationException('Supplier not found');
    }

    // Update supplier details
    if (dto.name) existingSupplier.updateName(dto.name);
    if (dto.email) existingSupplier.updateEmail(dto.email);
    if (dto.phone) existingSupplier.updatePhone(dto.phone);
    if (dto.address) existingSupplier.updateAddress(dto.address);
    if (dto.isActive !== undefined) {
      dto.isActive
        ? existingSupplier.activate()
        : existingSupplier.deactivate();
    }

    // Save updated supplier
    return this.supplierRepository.update(existingSupplier);
  }
}
