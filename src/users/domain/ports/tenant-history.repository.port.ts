import { TenantHistory } from '../entities/tenant-history.entity';
import { TenantChangeType } from '../entities/tenant-history.entity';

export interface ITenantHistoryRepository {
  save(history: TenantHistory): Promise<TenantHistory>;
  findById(id: string): Promise<TenantHistory | null>;
  findByTenantId(tenantId: string): Promise<TenantHistory[]>;
  findByUserId(userId: string): Promise<TenantHistory[]>;
  findByChangeType(changeType: TenantChangeType): Promise<TenantHistory[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<TenantHistory[]>;
  findByTenantIdAndDateRange(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TenantHistory[]>;
  delete(id: string): Promise<void>;
}
