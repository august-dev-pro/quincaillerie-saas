import { Injectable } from '@nestjs/common';
import { Supplier } from '../../domain/entities/supplier.entity';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';

@Injectable()
export class SupplierService {
  constructor(private readonly supplierRepository: ISupplierRepository) {}

  async findSuppliersByProduct(productId: string): Promise<Supplier[]> {
    // This would typically involve a join or additional repository method
    // Implementation depends on your specific database schema and requirements
    throw new Error('Not implemented');
  }

  async generateSupplierReport(tenantId: string): Promise<any> {
    const suppliers = await this.supplierRepository.findAll({
      tenantId,
    });

    return {
      total: suppliers.length,
      activeSuppliers: suppliers.filter((s) => s.isActiveSupplier()).length,
    };
  }
}
