import {
  TenantDeletionRequest,
  DeletionRequestStatus,
} from '../../domain/entities/tenant-deletion-request.entity';
import { UserRole } from '../../domain/enums/role.enum';

export interface DeletionRequestPrisma {
  id: string;
  tenantId: string;
  requestedById: string;
  requestedByRole: string;
  status: string;
  approvals: any;
  createdAt: Date;
  tenant?: any;
  requestedBy?: any;
}
export class TenantDeletionRequestMapper {
  static toDomain(prismaRequest: DeletionRequestPrisma): TenantDeletionRequest {
    const approvalsMap = new Map();
    for (const [role, data] of Object.entries(prismaRequest.approvals || {})) {
      approvalsMap.set(
        role as UserRole,
        data as { userId: string; date: Date },
      );
    }

    return TenantDeletionRequest.create({
      id: prismaRequest.id,
      tenantId: prismaRequest.tenantId,
      requestedBy: prismaRequest.requestedById,
      requestedByRole: prismaRequest.requestedByRole as UserRole,
      status: prismaRequest.status as DeletionRequestStatus,
      approvals: approvalsMap,
    });
  }

  static toPersistence(domainRequest: TenantDeletionRequest): any {
    const approvalsObject = {};
    Object.entries(domainRequest.getApprovals()).forEach(([key, value]) => {
      approvalsObject[key] = value;
    });

    return {
      id: domainRequest.getId(),
      tenantId: domainRequest.getTenantId(),
      requestedById: domainRequest.getRequestedById(),
      requestedByRole: domainRequest.getRequestedByRole(),
      status: domainRequest.getStatus(),
      approvals: approvalsObject,
      createdAt: domainRequest.getCreatedAt(),
    };
  }
}
