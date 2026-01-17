import { Injectable, Inject } from '@nestjs/common';

import { ILogger } from 'src/core/domain/ports/logger.port';
import { Tenant } from 'src/users/domain/entities/tenant.entity';
import { ITenantRepository } from 'src/users/domain/ports/tenant.repository.port';

@Injectable()
export class GetAllTenantsUseCase {
  constructor(
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(filters?: {
    isActive?: boolean;
    searchTerm?: string;
  }): Promise<Tenant[]> {
    try {
      // Si on a des filtres, on les applique
      if (filters) {
        const tenants = await this.tenantRepository.findWithFilters(filters);
        this.logger.debug(
          'GetAllTenantsUseCase',
          `Retrieved ${tenants.length} tenants with filters`,
        );
        return tenants;
      }

      // Sinon on récupère tous les tenants
      const tenants = await this.tenantRepository.findAll();
      this.logger.debug(
        'GetAllTenantsUseCase',
        `Retrieved ${tenants.length} tenants`,
      );

      return tenants;
    } catch (error) {
      this.logger.error(
        'GetAllTenantsUseCase',
        `Error retrieving tenants: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
