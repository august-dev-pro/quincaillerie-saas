import { Injectable, Inject } from '@nestjs/common';

import { ILogger } from 'src/core/domain/ports/logger.port';
import { PrismaService } from 'src/core/infrastructure/prisma/prisma.service';
import { Tenant } from 'src/users/domain/entities/tenant.entity';
import {
  ITenantRepository,
  TenantFilters,
} from 'src/users/domain/ports/tenant.repository.port';

@Injectable()
export class PrismaTenantRepository implements ITenantRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('ILogger') private readonly logger: ILogger,
  ) {}

  async save(tenant: Tenant): Promise<Tenant> {
    try {
      const data = {
        id: tenant.getId(),
        name: tenant.getName(),
        address: tenant.getAddress(),
        phone: tenant.getPhone(),
        isActive: tenant.isActiveTenant(),
        subscriptionExpiresAt: tenant.getSubscriptionExpiresAt(),
      };

      const savedTenant = await this.prisma.tenant.create({
        data,
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Tenant saved with ID: ${savedTenant.id}`,
      );

      return Tenant.create(savedTenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error saving tenant: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Tenant | null> {
    try {
      const tenant = await this.prisma.tenant.findUnique({
        where: { id },
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      if (!tenant) return null;

      return Tenant.create(tenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error finding tenant by id ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByName(name: string): Promise<Tenant | null> {
    try {
      const tenant = await this.prisma.tenant.findUnique({
        where: { name },
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      if (!tenant) return null;

      return Tenant.create(tenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error finding tenant by name ${name}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findAll(): Promise<Tenant[]> {
    try {
      const tenants = await this.prisma.tenant.findMany({
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return tenants.map((t) => Tenant.create(t));
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error finding all tenants: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findWithFilters(filters: TenantFilters): Promise<Tenant[]> {
    try {
      const where = this.buildWhereClause(filters);

      const tenants = await this.prisma.tenant.findMany({
        where,
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return tenants.map((t) => Tenant.create(t));
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error finding tenants with filters: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async update(tenant: Tenant): Promise<Tenant> {
    try {
      const data = {
        name: tenant.getName(),
        address: tenant.getAddress(),
        phone: tenant.getPhone(),
        isActive: tenant.isActiveTenant(),
        subscriptionExpiresAt: tenant.getSubscriptionExpiresAt(),
      };

      const updatedTenant = await this.prisma.tenant.update({
        where: { id: tenant.getId() },
        data,
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Tenant updated with ID: ${tenant.getId()}`,
      );

      return Tenant.create(updatedTenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error updating tenant ${tenant.getId()}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.tenant.delete({
        where: { id },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Tenant deleted with ID: ${id}`,
      );
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error deleting tenant ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async deleteMany(ids: string[]): Promise<void> {
    try {
      await this.prisma.tenant.deleteMany({
        where: {
          id: { in: ids },
        },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Deleted ${ids.length} tenants`,
      );
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error deleting multiple tenants: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async deactivate(id: string): Promise<Tenant> {
    try {
      const updatedTenant = await this.prisma.tenant.update({
        where: { id },
        data: { isActive: false },
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Tenant deactivated with ID: ${id}`,
      );

      return Tenant.create(updatedTenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error deactivating tenant ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async activate(id: string): Promise<Tenant> {
    try {
      const updatedTenant = await this.prisma.tenant.update({
        where: { id },
        data: { isActive: true },
        include: {
          users: true,
          histories: {
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      this.logger.debug(
        'PrismaTenantRepository',
        `Tenant activated with ID: ${id}`,
      );

      return Tenant.create(updatedTenant);
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error activating tenant ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async count(filters?: TenantFilters): Promise<number> {
    try {
      const where = filters ? this.buildWhereClause(filters) : {};
      return this.prisma.tenant.count({ where });
    } catch (error) {
      this.logger.error(
        'PrismaTenantRepository',
        `Error counting tenants: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private buildWhereClause(filters: TenantFilters): any {
    const where: any = {};

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.searchTerm) {
      where.OR = [
        { name: { contains: filters.searchTerm, mode: 'insensitive' } },
        { address: { contains: filters.searchTerm, mode: 'insensitive' } },
      ];
    }

    if (filters.subscriptionStatus) {
      const now = new Date();
      switch (filters.subscriptionStatus) {
        case 'active':
          where.subscriptionExpiresAt = { gt: now };
          break;
        case 'expired':
          where.subscriptionExpiresAt = { lt: now };
          break;
        case 'expiringSoon':
          const thirtyDaysFromNow = new Date(now.setDate(now.getDate() + 30));
          where.subscriptionExpiresAt = {
            gt: now,
            lt: thirtyDaysFromNow,
          };
          break;
      }
    }

    if (filters.createdAfter) {
      where.createdAt = { ...where.createdAt, gte: filters.createdAfter };
    }

    if (filters.createdBefore) {
      where.createdAt = { ...where.createdAt, lte: filters.createdBefore };
    }

    return where;
  }
}
