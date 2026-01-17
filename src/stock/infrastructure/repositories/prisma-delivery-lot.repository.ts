import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { IDeliveryLotRepository } from '../../domain/ports/repositories/delivery-lot-repository.interface';
import {
  DeliveryLot,
  DeliveryStatus,
} from '../../domain/entities/delivery-lot.entity';
import { DeliveryLotMapper } from '../mappers/delivery-lot.mapper';

@Injectable()
export class PrismaDeliveryLotRepository implements IDeliveryLotRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: DeliveryLotMapper,
  ) {}
  // async findDueLots(): Promise<DeliveryLot[]> {
  //   const dueLots = await this.prisma.deliveryLot.findMany({
  //     where: {
  //       status: DeliveryStatus.PENDING,
  //       deliveryDate: { lte: new Date() },
  //     },
  //     include: {
  //       product: true,
  //       supplier: true,
  //     },
  //   });

  //   return dueLots.map((lot) => this.mapper.toDomain(lot));
  // }

  // async findLateLots(): Promise<DeliveryLot[]> {
  //   const lateLots = await this.prisma.deliveryLot.findMany({
  //     where: {
  //       status: {
  //         not: DeliveryStatus.COMPLETED,
  //       },
  //       deliveryDate: { lt: new Date() },
  //     },
  //     include: {
  //       product: true,
  //       supplier: true,
  //     },
  //   });

  //   return lateLots.map((lot) => this.mapper.toDomain(lot));
  // }

  async count(options?: {
    productId?: string;
    supplierId?: string;
    status?: DeliveryStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number> {
    return this.prisma.deliveryLot.count({
      where: {
        ...(options?.productId && { productId: options.productId }),
        ...(options?.supplierId && { supplierId: options.supplierId }),
        ...(options?.status && { status: options.status }),
        ...(options?.startDate && { deliveryDate: { gte: options.startDate } }),
        ...(options?.endDate && { deliveryDate: { lte: options.endDate } }),
      },
    });
  }
  async create(deliveryLot: DeliveryLot): Promise<DeliveryLot> {
    const data = this.mapper.toPersistence(deliveryLot);
    const createdDeliveryLot = await this.prisma.deliveryLot.create({
      data,
      include: {
        product: true,
        supplier: true,
      },
    });
    return this.mapper.toDomain(createdDeliveryLot);
  }

  async findById(id: string): Promise<DeliveryLot | null> {
    const deliveryLotRecord = await this.prisma.deliveryLot.findUnique({
      where: { id },
      include: {
        product: true,
        supplier: true,
      },
    });
    return deliveryLotRecord ? this.mapper.toDomain(deliveryLotRecord) : null;
  }

  async update(deliveryLot: DeliveryLot): Promise<DeliveryLot> {
    const data = this.mapper.toPersistence(deliveryLot);
    const updatedDeliveryLot = await this.prisma.deliveryLot.update({
      where: { id: deliveryLot.getId() },
      data,
      include: {
        product: true,
        supplier: true,
      },
    });
    return this.mapper.toDomain(updatedDeliveryLot);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.deliveryLot.delete({ where: { id } });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      productId?: string;
      supplierId?: string;
      status?: DeliveryStatus;
      startDate?: Date;
      endDate?: Date;
    };
  }): Promise<DeliveryLot[]> {
    const { page = 1, limit = 20, filters } = options || {};

    const deliveryLots = await this.prisma.deliveryLot.findMany({
      where: {
        ...(filters?.productId ? { productId: filters.productId } : {}),
        ...(filters?.supplierId ? { supplierId: filters.supplierId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
        ...(filters?.startDate
          ? { deliveryDate: { gte: filters.startDate } }
          : {}),
        ...(filters?.endDate ? { deliveryDate: { lte: filters.endDate } } : {}),
      },
      include: {
        product: true,
        supplier: true,
      },
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: 'desc' },
    });

    return deliveryLots.map((lot) => this.mapper.toDomain(lot));
  }

  async findDueLots(): Promise<DeliveryLot[]> {
    const dueLots = await this.prisma.deliveryLot.findMany({
      where: {
        status: DeliveryStatus.PENDING,
        deliveryDate: { lte: new Date() },
      },
      include: {
        product: true,
        supplier: true,
      },
    });
    return dueLots.map((lot) => this.mapper.toDomain(lot));
  }

  async findLateLots(): Promise<DeliveryLot[]> {
    const lateLots = await this.prisma.deliveryLot.findMany({
      where: {
        status: {
          not: DeliveryStatus.COMPLETED,
        },
        deliveryDate: { lt: new Date() },
      },
      include: {
        product: true,
        supplier: true,
      },
    });
    return lateLots.map((lot) => this.mapper.toDomain(lot));
  }
}
