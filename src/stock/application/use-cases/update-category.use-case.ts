import { Inject, Injectable } from '@nestjs/common';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { Category } from '../../domain/entities/category.entity';
import { BusinessRuleValidationException } from '../../../core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(categoryId: string, dto: UpdateCategoryDto): Promise<Category> {
    // Find existing category
    const existingCategory = await this.categoryRepository.findById(categoryId);
    if (!existingCategory) {
      throw new BusinessRuleValidationException(
        'Category not found',
        'CATEGORY_NOT_FOUND',
        { categoryId },
      );
    }

    // Validate parent category if provided
    if (dto.parentId) {
      // Prevent setting category as its own parent
      if (dto.parentId === categoryId) {
        throw new BusinessRuleValidationException(
          'Category cannot be its own parent',
          'INVALID_PARENT_CATEGORY',
          { categoryId, parentId: dto.parentId },
        );
      }

      // Check if parent category exists
      const parentCategory = await this.categoryRepository.findById(
        dto.parentId,
      );
      if (!parentCategory) {
        throw new BusinessRuleValidationException(
          'Parent category not found',
          'PARENT_CATEGORY_NOT_FOUND',
          { parentId: dto.parentId },
        );
      }
    }

    // Update category details
    if (dto.name) {
      existingCategory.updateName(dto.name);
    }

    if (dto.description !== undefined) {
      existingCategory.updateDescription(dto.description);
    }

    if (dto.parentId !== undefined) {
      existingCategory.setParent(dto.parentId);
    }

    if (dto.isActive !== undefined) {
      dto.isActive
        ? existingCategory.activate()
        : existingCategory.deactivate();
    }

    // Save and return updated category
    return this.categoryRepository.update(existingCategory);
  }
}
