import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { ISupplierRepository } from '../../domain/ports/repositories/supplier-repository.interface';
import { Supplier } from '../../domain/entities/supplier.entity';
import { SupplierMapper } from '../mappers/supplier.mapper';

@Injectable()
export class PrismaSupplierRepository implements ISupplierRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: SupplierMapper,
  ) {}
  count(options?: { tenantId?: string; active?: boolean }): Promise<number> {
    throw new Error('Method not implemented.');
  }

  async create(supplier: Supplier): Promise<Supplier> {
    const data = this.mapper.toPersistence(supplier);
    const createdSupplier = await this.prisma.supplier.create({
      data,
      include: {
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(createdSupplier);
  }

  async findById(id: string): Promise<Supplier | null> {
    const supplierRecord = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        tenant: true,
        createdBy: true,
      },
    });
    return supplierRecord ? this.mapper.toDomain(supplierRecord) : null;
  }

  async update(supplier: Supplier): Promise<Supplier> {
    const data = this.mapper.toPersistence(supplier);
    const updatedSupplier = await this.prisma.supplier.update({
      where: { id: supplier.getId() },
      data,
      include: {
        tenant: true,
        createdBy: true,
      },
    });
    return this.mapper.toDomain(updatedSupplier);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.supplier.delete({ where: { id } });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      isActive?: boolean;
    };
  }): Promise<Supplier[]> {
    const { page = 1, limit = 20, filters } = options || {};

    const suppliers = await this.prisma.supplier.findMany({
      where: {
        ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
      },
      include: {
        tenant: true,
        createdBy: true,
      },
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: 'desc' },
    });

    return suppliers.map((supplier) => this.mapper.toDomain(supplier));
  }

  async findByEmail(email: string): Promise<Supplier | null> {
    const supplierRecord = await this.prisma.supplier.findFirst({
      where: { email },
      include: {
        tenant: true,
        createdBy: true,
      },
    });
    return supplierRecord ? this.mapper.toDomain(supplierRecord) : null;
  }

  async findByPhone(phone: string): Promise<Supplier | null> {
    const supplierRecord = await this.prisma.supplier.findFirst({
      where: { phone },
      include: {
        tenant: true,
        createdBy: true,
      },
    });
    return supplierRecord ? this.mapper.toDomain(supplierRecord) : null;
  }
}
