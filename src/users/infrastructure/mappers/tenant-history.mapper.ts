import {
  TenantHistory,
  TenantChangeType,
  ITenantChanges,
} from '../../domain/entities/tenant-history.entity';
import { UserRole } from '../../domain/enums/role.enum';

export interface TenantHistoryPrisma {
  id: string;
  tenantId: string;
  userId: string;
  userRole: string;
  changeType: string;
  changes: ITenantChanges[];
  createdAt: Date;
  tenant?: any;
  user?: any;
}

export class TenantHistoryMapper {
  static toDomain(prismaHistory: any): TenantHistory {
    const changes = prismaHistory.changes as ITenantChanges[];
    return TenantHistory.create({
      id: prismaHistory.id,
      tenantId: prismaHistory.tenantId,
      userId: prismaHistory.userId,
      userRole: prismaHistory.userRole as UserRole,
      changeType: prismaHistory.changeType as TenantChangeType,
      changes,
    });
  }

  static toPersistence(domainHistory: TenantHistory): any {
    return {
      id: domainHistory.getId(),
      tenantId: domainHistory.getTenantId(),
      userId: domainHistory.getUserId(),
      userRole: domainHistory.getUserRole(),
      changeType: domainHistory.getChangeType(),
      changes: domainHistory.getChanges(),
      createdAt: domainHistory.getCreatedAt(),
    };
  }
}
