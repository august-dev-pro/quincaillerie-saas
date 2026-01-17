import { Tenant } from '../entities/tenant.entity';

export interface ITenantRepository {
  save(tenant: Tenant): Promise<Tenant>;
  findById(id: string): Promise<Tenant | null>;
  findByName(name: string): Promise<Tenant | null>;
  findAll(): Promise<Tenant[]>;
  findWithFilters(filters: TenantFilters): Promise<Tenant[]>;
  update(tenant: Tenant): Promise<Tenant>;
  delete(id: string): Promise<void>;
  deleteMany(ids: string[]): Promise<void>;
  deactivate(id: string): Promise<Tenant>;
  activate(id: string): Promise<Tenant>;
  count(filters?: TenantFilters): Promise<number>;
}

export interface TenantFilters {
  isActive?: boolean;
  searchTerm?: string;
  subscriptionStatus?: 'active' | 'expired' | 'expiringSoon';
  createdAfter?: Date;
  createdBefore?: Date;
}
