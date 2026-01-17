import { Inject, Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { UpdateProductDto } from '../dtos/update-product.dto';
import { Product } from 'src/stock/domain/entities/product.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(productId: string, dto: UpdateProductDto): Promise<Product> {
    // Find existing product
    const existingProduct = await this.productRepository.findById(productId);
    if (!existingProduct) {
      throw new BusinessRuleValidationException('Product not found');
    }

    // Validate category if provided
    if (dto.categoryId) {
      const category = await this.categoryRepository.findById(dto.categoryId);
      if (!category) {
        throw new BusinessRuleValidationException('Category not found');
      }
    }

    // Update product details
    if (dto.name) existingProduct.updateName(dto.name);
    if (dto.description) existingProduct.updateDescription(dto.description);
    if (dto.purchasePrice && dto.sellingPrice) {
      existingProduct.updatePrices(dto.purchasePrice, dto.sellingPrice);
    }
    if (dto.minStock !== undefined) existingProduct.setMinStock(dto.minStock);
    if (dto.imageUrl) existingProduct.updateImageUrl(dto.imageUrl);
    if (dto.categoryId) existingProduct.updateCategory(dto.categoryId);
    if (dto.isActive !== undefined) {
      dto.isActive ? existingProduct.activate() : existingProduct.deactivate();
    }

    // Validate updated product
    this.validateProductUpdate(existingProduct);

    // Save updated product
    return this.productRepository.update(existingProduct);
  }

  private validateProductUpdate(product: Product): void {
    if (product.getSellingPrice() <= product.getPurchasePrice()) {
      throw new BusinessRuleValidationException(
        'Selling price must be higher than purchase price',
      );
    }
  }
}
