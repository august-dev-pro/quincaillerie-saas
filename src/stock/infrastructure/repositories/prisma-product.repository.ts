import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { Product } from '../../domain/entities/product.entity';
import { ProductMapper } from '../mappers/product.mapper';

@Injectable()
export class PrismaProductRepository implements IProductRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: ProductMapper,
  ) {}
  count(options?: {
    filters?: {
      categoryId?: string;
      tenantId?: string;
      minStock?: boolean;
      outOfStock?: boolean;
    };
  }): Promise<number> {
    throw new Error('Method not implemented.');
  }

  async create(product: Product): Promise<Product> {
    const data = this.mapper.toPersistence(product);

    const createdProduct = await this.prisma.product.create({
      data,
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(createdProduct);
  }

  async findById(id: string): Promise<Product | null> {
    const productRecord = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return productRecord ? this.mapper.toDomain(productRecord) : null;
  }

  async update(product: Product): Promise<Product> {
    const data = this.mapper.toPersistence(product);
    const updatedProduct = await this.prisma.product.update({
      where: { id: product.getId() },
      data,
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(updatedProduct);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      categoryId?: string;
      tenantId?: string;
      minStock?: boolean;
      outOfStock?: boolean;
    };
  }): Promise<Product[]> {
    const { page = 1, limit = 20, filters } = options || {};

    const products = await this.prisma.product.findMany({
      where: {
        ...(filters?.categoryId && { categoryId: filters.categoryId }),
        ...(filters?.tenantId && { tenantId: filters.tenantId }),
        ...(filters?.minStock && {
          quantity: { lte: this.prisma.product.fields.minStock },
        }),
        ...(filters?.outOfStock && { quantity: 0 }),
      },
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: 'desc' },
    });

    return products.map((product) => this.mapper.toDomain(product));
  }

  async findByCategory(categoryId: string): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: { categoryId },
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return products.map((product) => this.mapper.toDomain(product));
  }

  async findLowStockProducts(): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: {
        quantity: {
          lte: this.prisma.product.fields.minStock,
        },
      },
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return products.map((product) => this.mapper.toDomain(product));
  }

  async findBySku(sku: string, tenantId: string): Promise<Product | null> {
    const productRecord = await this.prisma.product.findFirst({
      where: {
        sku,
        tenantId,
      },
      include: {
        category: true,
        tenant: true,
        createdBy: true,
      },
    });
    return productRecord ? this.mapper.toDomain(productRecord) : null;
  }
}
