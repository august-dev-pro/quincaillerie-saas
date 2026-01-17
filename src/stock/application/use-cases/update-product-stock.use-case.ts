import { Inject, Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { Product } from '../../domain/entities/product.entity';
import { UpdateProductStockDto } from '../dtos/update-product-stock.dto';
import { BusinessRuleValidationException } from '../../../core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class UpdateProductStockUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
  ) {}

  async execute(
    productId: string,
    dto: UpdateProductStockDto,
  ): Promise<Product> {
    // Find existing product
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BusinessRuleValidationException(
        'Product not found',
        'PRODUCT_NOT_FOUND',
        { productId },
      );
    }

    // Validate stock update based on operation type
    switch (dto.type) {
      case 'add':
        this.validateAddStock(dto.quantity);
        product.updateStock(dto.quantity);
        break;

      case 'remove':
        this.validateRemoveStock(product, dto.quantity);
        product.updateStock(-dto.quantity);
        break;

      case 'set':
        this.validateSetStock(dto.quantity);
        product.setStock(dto.quantity);
        break;

      default:
        throw new BusinessRuleValidationException(
          'Invalid stock update operation',
          'INVALID_STOCK_OPERATION',
          { type: dto.type },
        );
    }

    // Save and return updated product
    return this.productRepository.update(product);
  }

  private validateAddStock(quantity: number): void {
    if (quantity <= 0) {
      throw new BusinessRuleValidationException(
        'Added stock quantity must be positive',
        'INVALID_STOCK_QUANTITY',
        { quantity },
      );
    }
  }

  private validateRemoveStock(product: Product, quantity: number): void {
    if (quantity <= 0) {
      throw new BusinessRuleValidationException(
        'Removed stock quantity must be positive',
        'INVALID_STOCK_QUANTITY',
        { quantity },
      );
    }

    if (product.getQuantity() < quantity) {
      throw new BusinessRuleValidationException(
        'Insufficient stock for removal',
        'INSUFFICIENT_STOCK',
        {
          currentStock: product.getQuantity(),
          requestedRemoval: quantity,
        },
      );
    }
  }

  private validateSetStock(quantity: number): void {
    if (quantity < 0) {
      throw new BusinessRuleValidationException(
        'Stock quantity cannot be negative',
        'INVALID_STOCK_QUANTITY',
        { quantity },
      );
    }
  }
}
