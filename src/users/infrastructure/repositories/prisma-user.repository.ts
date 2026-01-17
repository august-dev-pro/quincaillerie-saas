import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { IUserRepository } from '../../domain/ports/user.repository.port';
import { User } from '../../domain/entities/user.entity';
import { ILogger } from '../../../core/domain/ports/logger.port';
import { UserMapper } from '../mappers/user.mapper';
import { take } from 'rxjs';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('ILogger') private readonly logger: ILogger,
  ) {}

  async save(user: User): Promise<User> {
    const data = UserMapper.toPersistence(user);

    this.logger.debug(
      'PrismaUserRepository save',
      `User saved with Password: ${data.password}`,
    );

    const savedUser = await this.prisma.user.create({ data });

    this.logger.debug(
      'PrismaUserRepository',
      `User saved with ID: ${savedUser.id}`,
    );
    const userWithId = UserMapper.toDomain(savedUser);
    console.log('User saved: ', userWithId);
    return userWithId;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) return null;

    return UserMapper.toDomain(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return UserMapper.toDomain(user);
  }

  async findByTenantId(tenantId: string): Promise<User[]> {
    const users = await this.prisma.user.findMany({ where: { tenantId } });
    return users.map((user) => UserMapper.toDomain(user));
  }

  async update(user: User): Promise<User> {
    const data = UserMapper.toPersistence(user);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.getId() },
      data,
    });

    this.logger.debug(
      'PrismaUserRepository',
      `User updated with ID: ${user.getId()}`,
    );

    return UserMapper.toDomain(updatedUser);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
    this.logger.debug('PrismaUserRepository', `User deleted with ID: ${id}`);
  }

  async findAll(filters: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    date?: Date | null;
  }): Promise<User[]> {
    const { page, limit, tenantId, date } = filters;

    const where: any = {};

    if (tenantId) {
      where.tenantId = tenantId;
    }

    if (date) {
      where.createdAt = { gte: date }; // Filtrer les utilisateurs créés après une certaine date
    }

    if (limit) {
      const users = await this.prisma.user.findMany({
        where,
        skip: page && limit ? (page - 1) * limit : undefined,
        take: limit,
      });

      return users.map((user) => UserMapper.toDomain(user));
    } else {
      const users = await this.prisma.user.findMany({
        where,
      });

      return users.map((user) => UserMapper.toDomain(user));
    }
  }
}
