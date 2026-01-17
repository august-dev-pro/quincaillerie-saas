import { Injectable, Inject, NotFoundException } from '@nestjs/common';

import { ILogger } from 'src/core/domain/ports/logger.port';
import { Tenant } from 'src/users/domain/entities/tenant.entity';
import { ITenantRepository } from 'src/users/domain/ports/tenant.repository.port';

@Injectable()
export class GetTenantByIdUseCase {
  constructor(
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(id: string): Promise<Tenant> {
    try {
      const tenant = await this.tenantRepository.findById(id);

      if (!tenant) {
        throw new NotFoundException('Tenant not found');
      }

      this.logger.debug(
        'GetTenantByIdUseCase',
        `Tenant retrieved successfully: ${id}`,
      );

      return tenant;
    } catch (error) {
      this.logger.error(
        'GetTenantByIdUseCase',
        `Error retrieving tenant: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
