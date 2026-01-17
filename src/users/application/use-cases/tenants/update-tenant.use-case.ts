import { Injectable, Inject, NotFoundException } from '@nestjs/common';

import { ILogger } from 'src/core/domain/ports/logger.port';
import {
  TenantHistory,
  TenantChangeType,
} from 'src/users/domain/entities/tenant-history.entity';
import { UserRole } from 'src/users/domain/enums/role.enum';
import { ITenantHistoryRepository } from 'src/users/domain/ports/tenant-history.repository.port';
import { ITenantRepository } from 'src/users/domain/ports/tenant.repository.port';
import { UpdateTenantDto } from '../../dtos/update-tenant.dto';
import { Tenant } from 'src/users/domain/entities/tenant.entity';

@Injectable()
export class UpdateTenantUseCase {
  constructor(
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ITenantHistoryRepository')
    private readonly historyRepository: ITenantHistoryRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(
    id: string,
    updateDto: UpdateTenantDto,
    userId: string,
    userRole: UserRole,
  ): Promise<Tenant> {
    try {
      // Vérifier que le tenant existe
      const tenant = await this.tenantRepository.findById(id);
      if (!tenant) {
        throw new NotFoundException('Tenant not found');
      }

      // Sauvegarde des anciennes valeurs pour l'historique
      const oldValues = {
        name: tenant.getName(),
        address: tenant.getAddress(),
        phone: tenant.getPhone(),
        subscriptionExpiresAt: tenant.getSubscriptionExpiresAt(),
      };

      // Mise à jour des propriétés du tenant
      if (updateDto.name) tenant['name'] = updateDto.name;
      if (updateDto.address) tenant['address'] = updateDto.address;
      if (updateDto.phone) tenant['phone'] = updateDto.phone;
      if (updateDto.subscriptionExpiresAt) {
        tenant['subscriptionExpiresAt'] = updateDto.subscriptionExpiresAt;
      }

      // Mise à jour dans la base de données
      const updatedTenant = await this.tenantRepository.update(tenant);

      // Création de l'historique des modifications
      const changes = this.generateChangesLog(oldValues, updateDto);

      if (changes.length > 0) {
        await this.historyRepository.save(
          TenantHistory.create({
            tenantId: id,
            userId,
            userRole,
            changeType: TenantChangeType.UPDATED,
            changes,
          }),
        );
      }

      this.logger.log(
        'UpdateTenantUseCase',
        `Tenant ${id} updated successfully`,
      );

      return updatedTenant;
    } catch (error) {
      this.logger.error(
        'UpdateTenantUseCase',
        `Error updating tenant ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private generateChangesLog(
    oldValues: Record<string, any>,
    newValues: UpdateTenantDto,
  ): { field: string; oldValue: any; newValue: any }[] {
    const changes = [];

    for (const [key, newValue] of Object.entries(newValues)) {
      if (newValue !== undefined && oldValues[key] !== newValue) {
        changes.push({
          field: key,
          oldValue: oldValues[key],
          newValue: newValue,
        });
      }
    }

    return changes;
  }
}
