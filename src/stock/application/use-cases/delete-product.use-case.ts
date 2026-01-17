import { Inject, Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class DeleteProductUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
  ) {}

  async execute(productId: string): Promise<void> {
    // Find existing product
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BusinessRuleValidationException('Product not found');
    }

    // Prevent deletion of products with stock
    if (product.getQuantity() > 0) {
      throw new BusinessRuleValidationException(
        'Cannot delete product with existing stock',
      );
    }

    // Delete product
    await this.productRepository.delete(productId);
  }
}
