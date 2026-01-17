import { Injectable } from '@nestjs/common';
import { Category } from '../../domain/entities/category.entity';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async getCategoryHierarchy(tenantId: string): Promise<Category[]> {
    const categories = await this.categoryRepository.findAll({
      tenantId,
      parentId: null,
    });

    const populatedCategories = await Promise.all(
      categories.map(async (category) => {
        const subcategories = await this.categoryRepository.findSubcategories(
          category.getId(),
        );
        return { ...category.toJSON(), subcategories };
      }),
    );

    return populatedCategories as unknown as Category[];
  }
}
