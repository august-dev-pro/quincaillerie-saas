import { Supplier } from '../../entities/supplier.entity';

export interface ISupplierRepository {
  create(supplier: Supplier): Promise<Supplier>;
  findById(id: string): Promise<Supplier | null>;
  update(supplier: Supplier): Promise<Supplier>;
  delete(id: string): Promise<void>;
  findAll(options?: {
    page?: number;
    limit?: number;
    tenantId?: string;
    active?: boolean;
  }): Promise<Supplier[]>;
  count(options?: { tenantId?: string; active?: boolean }): Promise<number>;
  findByEmail(email: string, tenantId: string): Promise<Supplier | null>;
}
