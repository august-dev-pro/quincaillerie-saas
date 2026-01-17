import { Inject, Injectable } from '@nestjs/common';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { Category } from 'src/stock/domain/entities/category.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class GetCategoryUseCase {
  constructor(
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async executeById(categoryId: string): Promise<Category> {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new BusinessRuleValidationException('Category not found');
    }
    return category;
  }

  async executeAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      parentId?: string | null;
      isActive?: boolean;
    };
  }): Promise<Category[]> {
    return this.categoryRepository.findAll(options);
  }
}
