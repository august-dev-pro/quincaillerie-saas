import {
  TenantDeletionRequest,
  DeletionRequestStatus,
} from '../entities/tenant-deletion-request.entity';

export interface ITenantDeletionRequestRepository {
  save(request: TenantDeletionRequest): Promise<TenantDeletionRequest>;
  findById(id: string): Promise<TenantDeletionRequest | null>;
  findByTenantId(tenantId: string): Promise<TenantDeletionRequest[]>;
  findPendingByTenantId(
    tenantId: string,
  ): Promise<TenantDeletionRequest | null>;
  findByStatus(status: DeletionRequestStatus): Promise<TenantDeletionRequest[]>;
  findByRequesterId(userId: string): Promise<TenantDeletionRequest[]>;
  findByApproverIds(userIds: string[]): Promise<TenantDeletionRequest[]>;
  updateStatus(
    id: string,
    status: DeletionRequestStatus,
  ): Promise<TenantDeletionRequest>;
  delete(id: string): Promise<void>;
}
