import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { CategoryMapper } from '../mappers/category.mapper';

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: CategoryMapper,
  ) {}
  count(options?: {
    tenantId?: string;
    parentId?: string | null;
    active?: boolean;
  }): Promise<number> {
    throw new Error('Method not implemented.');
  }

  async create(category: Category): Promise<Category> {
    const data = this.mapper.toPersistence(category);
    const createdCategory = await this.prisma.category.create({
      data,
      include: {
        parent: true,
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(createdCategory);
  }

  async findById(id: string): Promise<Category | null> {
    const categoryRecord = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        tenant: true,
        createdBy: true,
      },
    });
    return categoryRecord ? this.mapper.toDomain(categoryRecord) : null;
  }

  async update(category: Category): Promise<Category> {
    const data = this.mapper.toPersistence(category);
    const updatedCategory = await this.prisma.category.update({
      where: { id: category.getId() },
      data,
      include: {
        parent: true,
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(updatedCategory);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    name?: string; // Ajoutez cette ligne
    tenantId?: string; // Ajoutez cette ligne
    filters?: {
      parentId?: string | null;
      isActive?: boolean;
      name?: string; // Ajoutez aussi cette ligne
      tenantId?: string; // Et celle-ci
    };
  }): Promise<Category[]> {
    const {
      page = 1,
      limit = 20,
      name, // Ajoutez cette ligne
      tenantId, // Ajoutez cette ligne
      filters,
    } = options || {};

    const categories = await this.prisma.category.findMany({
      where: {
        ...(filters?.parentId !== undefined && { parentId: filters.parentId }),
        ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
        // Ajoutez ces conditions
        ...(name && { name }),
        ...(tenantId && { tenantId }),
        ...(filters?.name && { name: filters.name }),
        ...(filters?.tenantId && { tenantId: filters.tenantId }),
      },
      include: {
        parent: true,
        tenant: true,
        createdBy: true,
      },
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: 'desc' },
    });

    return categories.map((category) => this.mapper.toDomain(category));
  }

  async findSubcategories(parentId: string): Promise<Category[]> {
    const categories = await this.prisma.category.findMany({
      where: { parentId },
      include: {
        parent: true,
        tenant: true,
        createdBy: true,
      },
    });
    return categories.map((category) => this.mapper.toDomain(category));
  }
}
