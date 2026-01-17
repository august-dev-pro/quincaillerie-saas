import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { ITenantDeletionRequestRepository } from '../../domain/ports/tenant-deletion-request.repository.port';
import {
  TenantDeletionRequest,
  DeletionRequestStatus,
} from '../../domain/entities/tenant-deletion-request.entity';
import { TenantDeletionRequestMapper } from '../mappers/tenant-deletion-request.mapper';

@Injectable()
export class PrismaTenantDeletionRequestRepository
  implements ITenantDeletionRequestRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async save(request: TenantDeletionRequest): Promise<TenantDeletionRequest> {
    const data = TenantDeletionRequestMapper.toPersistence(request);
    console.log('Tenant deletion request saved: ', data);
    const savedRequest = await this.prisma.tenantDeletionRequest.create({
      data,
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return TenantDeletionRequestMapper.toDomain(savedRequest);
  }

  async findById(id: string): Promise<TenantDeletionRequest | null> {
    const request = await this.prisma.tenantDeletionRequest.findUnique({
      where: { id },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return request ? TenantDeletionRequestMapper.toDomain(request) : null;
  }

  async findByTenantId(tenantId: string): Promise<TenantDeletionRequest[]> {
    const requests = await this.prisma.tenantDeletionRequest.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return requests.map(TenantDeletionRequestMapper.toDomain);
  }

  async findPendingByTenantId(
    tenantId: string,
  ): Promise<TenantDeletionRequest | null> {
    const request = await this.prisma.tenantDeletionRequest.findFirst({
      where: {
        tenantId,
        status: DeletionRequestStatus.PENDING,
      },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return request ? TenantDeletionRequestMapper.toDomain(request) : null;
  }

  async findByStatus(
    status: DeletionRequestStatus,
  ): Promise<TenantDeletionRequest[]> {
    const requests = await this.prisma.tenantDeletionRequest.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return requests.map(TenantDeletionRequestMapper.toDomain);
  }

  async findByRequesterId(userId: string): Promise<TenantDeletionRequest[]> {
    const requests = await this.prisma.tenantDeletionRequest.findMany({
      where: { requestedById: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return requests.map(TenantDeletionRequestMapper.toDomain);
  }

  async findByApproverIds(userIds: string[]): Promise<TenantDeletionRequest[]> {
    const requests = await this.prisma.tenantDeletionRequest.findMany({
      where: {
        approvals: {
          array_contains: userIds,
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return requests.map(TenantDeletionRequestMapper.toDomain);
  }

  async updateStatus(
    id: string,
    status: DeletionRequestStatus,
  ): Promise<TenantDeletionRequest> {
    const updatedRequest = await this.prisma.tenantDeletionRequest.update({
      where: { id },
      data: { status },
      include: {
        tenant: true,
        requestedBy: true,
      },
    });
    return TenantDeletionRequestMapper.toDomain(updatedRequest);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.tenantDeletionRequest.delete({
      where: { id },
    });
  }
}
