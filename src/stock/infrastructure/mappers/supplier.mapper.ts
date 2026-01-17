import { Injectable } from '@nestjs/common';
import { Supplier } from '../../domain/entities/supplier.entity';
import { EmailAddress } from '../../../core/domain/value-objects/email.value-object';

@Injectable()
export class SupplierMapper {
  toPersistence(supplier: Supplier): any {
    const supplierJson = supplier.toJSON();
    return {
      id: supplierJson.id,
      name: supplierJson.name,
      email: supplierJson.email,
      phone: supplierJson.phone,
      address: supplierJson.address,
      isActive: supplierJson.isActive,
      tenantId: supplierJson.tenantId,
      createdById: supplierJson.createdById,
    };
  }

  toDomain(record: any): Supplier {
    return Supplier.create({
      id: record.id,
      name: record.name,
      email: record.email,
      phone: record.phone,
      address: record.address,
      isActive: record.isActive,
      tenantId: record.tenantId,
      createdById: record.createdById,
    });
  }
}
