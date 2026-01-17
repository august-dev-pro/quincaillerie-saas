import { Inject, Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { Product } from 'src/stock/domain/entities/product.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class GetProductUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
  ) {}

  async executeById(productId: string): Promise<Product> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BusinessRuleValidationException('Product not found');
    }
    return product;
  }

  async executeAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      categoryId?: string;
      minStock?: boolean;
      isActive?: boolean;
    };
  }): Promise<Product[]> {
    console.log(options);
    return this.productRepository.findAll(options);
  }

  async executeLowStock(): Promise<Product[]> {
    return this.productRepository.findLowStockProducts();
  }
}
