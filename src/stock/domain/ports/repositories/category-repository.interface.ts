import { Category } from '../../entities/category.entity';

export interface ICategoryRepository {
  create(category: Category): Promise<Category>;
  findById(id: string): Promise<Category | null>;
  update(category: Category): Promise<Category>;
  delete(id: string): Promise<void>;
  findAll(options?: {
    page?: number;
    limit?: number;
    tenantId?: string;
    parentId?: string | null;
    active?: boolean;
    name?: string;
  }): Promise<Category[]>;
  count(options?: {
    tenantId?: string;
    parentId?: string | null;
    active?: boolean;
  }): Promise<number>;
  findSubcategories(parentId: string): Promise<Category[]>;
}
