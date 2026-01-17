import { Inject, Injectable } from '@nestjs/common';
import { ILogger } from 'src/core/domain/ports/logger.port';
import { PrismaService } from 'src/core/infrastructure/prisma/prisma.service';
import {
  TenantHistory,
  TenantChangeType,
} from 'src/users/domain/entities/tenant-history.entity';
import { ITenantHistoryRepository } from 'src/users/domain/ports/tenant-history.repository.port';
import { TenantHistoryMapper } from '../mappers/tenant-history.mapper';

@Injectable()
export class PrismaTenantHistoryRepository implements ITenantHistoryRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('ILogger') private readonly logger: ILogger,
  ) {}

  async save(history: TenantHistory): Promise<TenantHistory> {
    try {
      const data = TenantHistoryMapper.toPersistence(history);
      const savedHistory = await this.prisma.tenantHistory.create({
        data,
        include: { tenant: true, user: true },
      });

      this.logger.debug(
        'TenantHistoryRepository',
        `History saved with ID: ${savedHistory.id}`,
      );
      return TenantHistoryMapper.toDomain(savedHistory);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `Save error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findById(id: string): Promise<TenantHistory | null> {
    try {
      const history = await this.prisma.tenantHistory.findUnique({
        where: { id },
        include: { tenant: true, user: true },
      });
      return history ? TenantHistoryMapper.toDomain(history) : null;
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindById error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByTenantId(tenantId: string): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindByTenantId error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByUserId(userId: string): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindByUserId error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByChangeType(
    changeType: TenantChangeType,
  ): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: { changeType },
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindByChangeType error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindByDateRange error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findByTenantIdAndDateRange(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: {
          tenantId,
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindByTenantIdAndDateRange error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findWithFilters(filters: {
    tenantIds?: string[];
    userIds?: string[];
    changeTypes?: TenantChangeType[];
    startDate?: Date;
    endDate?: Date;
  }): Promise<TenantHistory[]> {
    try {
      const where: any = {};

      if (filters.tenantIds?.length) where.tenantId = { in: filters.tenantIds };
      if (filters.userIds?.length) where.userId = { in: filters.userIds };
      if (filters.changeTypes?.length)
        where.changeType = { in: filters.changeTypes };

      if (filters.startDate || filters.endDate) {
        where.createdAt = {};
        if (filters.startDate) where.createdAt.gte = filters.startDate;
        if (filters.endDate) where.createdAt.lte = filters.endDate;
      }

      const histories = await this.prisma.tenantHistory.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { tenant: true, user: true },
      });

      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindWithFilters error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async countByTenantId(tenantId: string): Promise<number> {
    try {
      return this.prisma.tenantHistory.count({
        where: { tenantId },
      });
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `CountByTenantId error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.tenantHistory.delete({
        where: { id },
      });
      this.logger.debug(
        'TenantHistoryRepository',
        `History deleted with ID: ${id}`,
      );
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `Delete error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async deleteByTenantId(tenantId: string): Promise<void> {
    try {
      await this.prisma.tenantHistory.deleteMany({
        where: { tenantId },
      });
      this.logger.debug(
        'TenantHistoryRepository',
        `History deleted for tenant: ${tenantId}`,
      );
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `DeleteByTenantId error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findLatestByTenantId(
    tenantId: string,
    limit: number = 10,
  ): Promise<TenantHistory[]> {
    try {
      const histories = await this.prisma.tenantHistory.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: { tenant: true, user: true },
      });
      return histories.map(TenantHistoryMapper.toDomain);
    } catch (error) {
      this.logger.error(
        'TenantHistoryRepository',
        `FindLatestByTenantId error: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}