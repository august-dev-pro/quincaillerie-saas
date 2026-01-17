import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ILogger } from 'src/core/domain/ports/logger.port';
import { UniqueEntityID } from 'src/core/domain/value-objects/id.value-object';
import {
  TenantDeletionRequest,
  DeletionRequestStatus,
} from 'src/users/domain/entities/tenant-deletion-request.entity';
import {
  TenantChangeType,
  TenantHistory,
} from 'src/users/domain/entities/tenant-history.entity';
import { UserRole } from 'src/users/domain/enums/role.enum';
import { ITenantDeletionRequestRepository } from 'src/users/domain/ports/tenant-deletion-request.repository.port';
import { ITenantHistoryRepository } from 'src/users/domain/ports/tenant-history.repository.port';
import { ITenantRepository } from 'src/users/domain/ports/tenant.repository.port';
@Injectable()
export class DeleteTenantUseCase {
  constructor(
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ITenantDeletionRequestRepository')
    private readonly deletionRequestRepository: ITenantDeletionRequestRepository,
    @Inject('ITenantHistoryRepository')
    private readonly historyRepository: ITenantHistoryRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(
    tenantId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    try {
      // Vérifier que le tenant existe
      const tenant = await this.tenantRepository.findById(tenantId);
      if (!tenant) {
        throw new NotFoundException('Tenant not found');
      }

      // Vérifier les permissions
      await this.validateUserPermissions(userId, userRole, tenant);

      // Récupérer ou créer la demande de suppression
      const deletionRequest = await this.getOrCreateDeletionRequest(
        tenantId,
        userId,
        userRole,
      );

      // Ajouter l'approbation
      await this.addApproval(deletionRequest, userId, userRole);

      // Si approuvé, supprimer le tenant
      if (deletionRequest.isApproved()) {
        await this.deleteTenant(tenantId, userId, userRole, deletionRequest);
      } else {
        await this.saveDeletionRequestProgress(
          deletionRequest,
          tenantId,
          userRole,
        );
      }
    } catch (error) {
      this.logger.error(
        'DeleteTenantUseCase',
        `Error while processing tenant deletion: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  private async validateUserPermissions(
    userId: string,
    userRole: UserRole,
    tenant: any,
  ): Promise<void> {
    // Vérifier que l'utilisateur a les droits nécessaires
    const hasPermission = await this.checkUserPermission(
      userId,
      userRole,
      tenant,
    );
    if (!hasPermission) {
      throw new ForbiddenException('User does not have required permissions');
    }
  }

  private async checkUserPermission(
    userId: string,
    userRole: UserRole,
    tenant: any,
  ): Promise<boolean> {
    switch (userRole) {
      case UserRole.SUPER_ADMIN:
        return true;
      case UserRole.TENANT_ADMIN:
        return tenant.adminIds.includes(userId);
      case UserRole.TENANT_OWNER:
        return tenant.ownerId === userId;
      default:
        return false;
    }
  }

  private async getOrCreateDeletionRequest(
    tenantId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<TenantDeletionRequest> {
    let deletionRequest =
      await this.deletionRequestRepository.findPendingByTenantId(tenantId);

    if (!deletionRequest) {
      deletionRequest = TenantDeletionRequest.create({
        tenantId,
        requestedBy: userId,
        requestedByRole: userRole,
      });

      await this.historyRepository.save(
        TenantHistory.create({
          tenantId,
          userId,
          userRole,
          changeType: TenantChangeType.DELETED,
          changes: [
            {
              field: 'status',
              oldValue: null,
              newValue: DeletionRequestStatus.PENDING,
            },
          ],
        }),
      );
    }

    return deletionRequest;
  }

  private async addApproval(
    deletionRequest: TenantDeletionRequest,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    try {
      deletionRequest.approve(userId, userRole);
      await this.deletionRequestRepository.save(deletionRequest);

      await this.historyRepository.save(
        TenantHistory.create({
          tenantId: deletionRequest.getTenantId(),
          userId,
          userRole,
          changeType: TenantChangeType.APPROVED,
          changes: [
            {
              field: 'approvals',
              newValue: userRole,
            },
          ],
        }),
      );
    } catch (error) {
      this.logger.error(
        'DeleteTenantUseCase',
        `Error while adding approval: ${error.message}`,
      );
      throw error;
    }
  }

  private async deleteTenant(
    tenantId: string,
    userId: string,
    userRole: UserRole,
    deletionRequest: TenantDeletionRequest,
  ): Promise<void> {
    try {
      await this.tenantRepository.delete(tenantId);

      await this.historyRepository.save(
        TenantHistory.create({
          tenantId,
          userId,
          userRole,
          changeType: TenantChangeType.DELETED,
          changes: [
            {
              field: 'status',
              oldValue: 'active',
              newValue: 'deleted',
            },
          ],
          metadata: {
            deletionRequestId: deletionRequest.getId(),
            approvals: deletionRequest.getApprovals(),
          },
        }),
      );

      this.logger.log(
        'DeleteTenantUseCase',
        `Tenant ${tenantId} deleted successfully after all approvals`,
      );
    } catch (error) {
      this.logger.error(
        'DeleteTenantUseCase',
        `Error while deleting tenant: ${error.message}`,
      );
      throw error;
    }
  }

  private async saveDeletionRequestProgress(
    deletionRequest: TenantDeletionRequest,
    tenantId: string,
    userRole: UserRole,
  ): Promise<void> {
    await this.deletionRequestRepository.save(deletionRequest);

    this.logger.log(
      'DeleteTenantUseCase',
      `Approval added for tenant ${tenantId} deletion by ${userRole}`,
    );
  }
}
