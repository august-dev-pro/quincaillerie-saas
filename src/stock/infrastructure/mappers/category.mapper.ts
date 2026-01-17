import { Injectable } from '@nestjs/common';
import { Category } from '../../domain/entities/category.entity';

@Injectable()
export class CategoryMapper {
  toPersistence(category: Category): any {
    const categoryJson = category.toJSON();
    return {
      id: categoryJson.id,
      name: categoryJson.name,
      description: categoryJson.description,
      parentId: categoryJson.parentId,
      tenantId: categoryJson.tenantId,
      createdById: categoryJson.createdById,
      isActive: categoryJson.isActive,
    };
  }

  toDomain(record: any): Category {
    return Category.create({
      id: record.id,
      name: record.name,
      description: record.description,
      parentId: record.parentId,
      tenantId: record.tenantId,
      createdById: record.createdById,
      isActive: record.isActive,
    });
  }
}
