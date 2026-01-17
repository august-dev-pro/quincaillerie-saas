import { Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
// import { StockNotificationService } from './stock-notification.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: IProductRepository,
    // private readonly notificationService: StockNotificationService,
  ) {}

  async checkAndNotifyLowStock(adminEmails: string[]): Promise<void> {
    const lowStockProducts =
      await this.productRepository.findLowStockProducts();

    if (lowStockProducts.length > 0) {
      // await this.notificationService.notifyLowStock(
      //   lowStockProducts,
      //   adminEmails,
      // );
    }
  }

  async generateProductReport(tenantId: string): Promise<any> {
    const products = await this.productRepository.findAll({
      filters: { tenantId },
    });

    return {
      total: products.length,
      activeProducts: products.filter((p) => p.isProductActive()).length,
      lowStockProducts: products.filter((p) => p.isLowStock()).length,
      outOfStockProducts: products.filter((p) => p.isOutOfStock()).length,
      totalStockValue: products.reduce(
        (sum, product) =>
          sum + product.getQuantity() * product.getPurchasePrice(),
        0,
      ),
    };
  }
}
