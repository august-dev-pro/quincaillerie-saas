import { Inject, Injectable } from '@nestjs/common';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
  ) {}

  async execute(categoryId: string): Promise<void> {
    // Find existing category
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new BusinessRuleValidationException('Category not found');
    }

    // Check for subcategories
    const subcategories =
      await this.categoryRepository.findSubcategories(categoryId);
    if (subcategories.length > 0) {
      throw new BusinessRuleValidationException(
        'Cannot delete category with subcategories',
      );
    }

    // Check for products in this category
    const productsInCategory =
      await this.productRepository.findByCategory(categoryId);
    if (productsInCategory.length > 0) {
      throw new BusinessRuleValidationException(
        'Cannot delete category with associated products',
      );
    }

    // Delete category
    await this.categoryRepository.delete(categoryId);
  }
}
