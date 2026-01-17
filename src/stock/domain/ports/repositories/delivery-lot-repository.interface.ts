import {
  DeliveryLot,
  DeliveryStatus,
} from '../../entities/delivery-lot.entity';

export interface IDeliveryLotRepository {
  create(deliveryLot: DeliveryLot): Promise<DeliveryLot>;
  findById(id: string): Promise<DeliveryLot | null>;
  update(deliveryLot: DeliveryLot): Promise<DeliveryLot>;
  delete(id: string): Promise<void>;
  findAll(options?: {
    page?: number;
    limit?: number;
    productId?: string;
    supplierId?: string;
    tenantId?: string;
    status?: DeliveryStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<DeliveryLot[]>;
  count(options?: {
    productId?: string;
    supplierId?: string;
    tenantId?: string;
    status?: DeliveryStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<number>;
  findDueLots(): Promise<DeliveryLot[]>;
  findLateLots(): Promise<DeliveryLot[]>;
}
