import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import { Supplier } from '../../domain/entities/supplier.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { CreateSupplierDto } from '../dtos/create-supplier.dto';

@Injectable()
export class CreateSupplierUseCase {
  constructor(
    @Inject('ISupplierRepository')
    private readonly supplierRepository: ISupplierRepository,
  ) {}

  async execute(
    dto: CreateSupplierDto,
    userId: string,
    tenantId: string,
  ): Promise<Supplier> {
    // Check for existing supplier with same email or name
    const existingByEmail = await this.supplierRepository.findByEmail(
      dto.email,
      tenantId,
    );
    if (existingByEmail) {
      throw new BusinessRuleValidationException(
        'Supplier with this email already exists',
      );
    }

    // Create supplier entity
    const supplier = Supplier.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      address: dto.address,
      tenantId,
      createdById: userId,
    });

    // Save supplier
    return this.supplierRepository.create(supplier);
  }
}
