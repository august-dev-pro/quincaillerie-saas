import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { Category } from '../../domain/entities/category.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { CreateCategoryDto } from '../dtos/create-category.dto';

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    dto: CreateCategoryDto,
    userId: string,
    tenantId: string,
  ): Promise<Category> {
    // Check for existing category with same name in tenant
    const existingCategory = await this.categoryRepository.findAll({
      name: dto.name,
      tenantId,
    });

    if (existingCategory.length > 0) {
      throw new BusinessRuleValidationException(
        'Category with this name already exists',
        'DUPLICATE_CATEGORY_NAME',
        {
          name: dto.name,
          tenantId: tenantId,
        },
      );
    }

    // Validate parent category if provided
    if (dto.parentId) {
      const parentCategory = await this.categoryRepository.findById(
        dto.parentId,
      );
      if (!parentCategory) {
        throw new BusinessRuleValidationException('Parent category not found');
      }
    }

    // Create category entity
    const category = Category.create({
      name: dto.name,
      description: dto.description,
      parentId: dto.parentId,
      tenantId,
      createdById: userId,
    });

    try {
      // Save category
      return this.categoryRepository.create(category);
    } catch (error) {
      throw new InternalServerErrorException(
        'Impossible de créer la catégorie',
        error,
      );
    }
  }
}
