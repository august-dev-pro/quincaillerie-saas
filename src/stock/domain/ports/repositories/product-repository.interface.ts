import { Product } from '../../entities/product.entity';

export interface IProductRepository {
  create(product: Product): Promise<Product>;
  findById(id: string): Promise<Product | null>;
  update(product: Product): Promise<Product>;
  delete(id: string): Promise<void>;

  findAll(options?: {
    page?: number;
    limit?: number;
    filters?: {
      categoryId?: string;
      tenantId?: string;
      minStock?: boolean;
      outOfStock?: boolean;
    };
  }): Promise<Product[]>;

  count(options?: {
    filters?: {
      categoryId?: string;
      tenantId?: string;
      minStock?: boolean;
      outOfStock?: boolean;
    };
  }): Promise<number>;

  findByCategory(categoryId: string): Promise<Product[]>;

  findLowStockProducts(): Promise<Product[]>;

  findBySku(sku: string, tenantId: string): Promise<Product | null>;
}
