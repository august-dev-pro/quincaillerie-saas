import { Tenant } from '../../domain/entities/tenant.entity';

export class TenantMapper {
  static toDomain(raw: any): Tenant {
    return new Tenant(
      raw.id,
      raw.name,
      raw.address,
      raw.phone,
      raw.isActive,
      raw.subscriptionExpiresAt,
    );
  }

  static toPersistence(tenant: Tenant): any {
    return {
      id: tenant.getId(),
      name: tenant.getName(),
      address: tenant.getAddress(),
      phone: tenant.getPhone(),
      isActive: tenant.isActiveTenant(),
      subscriptionExpiresAt: tenant.getSubscriptionExpiresAt(),
    };
  }
}
