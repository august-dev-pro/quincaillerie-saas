import { Injectable } from '@nestjs/common';
import { Product } from 'src/stock/domain/entities/product.entity';

@Injectable()
export class ProductMapper {
  toPersistence(product: Product): any {
    const productJson = product.toJSON();
    return {
      id: productJson.id,
      sku: productJson.sku,
      name: productJson.name,
      description: productJson.description,
      purchasePrice: productJson.purchasePrice,
      sellingPrice: productJson.sellingPrice,
      quantity: productJson.quantity,
      minStock: productJson.minStock,
      imageUrl: productJson.imageUrl,
      isActive: productJson.isActive,
      categoryId: productJson.categoryId,
      tenantId: productJson.tenantId,
      createdById: productJson.createdById,
    };
  }

  toDomain(record: any): Product {
    return Product.create({
      id: record.id,
      sku: record.sku,
      name: record.name,
      description: record.description,
      purchasePrice: record.purchasePrice,
      sellingPrice: record.sellingPrice,
      quantity: record.quantity,
      minStock: record.minStock,
      imageUrl: record.imageUrl,
      isActive: record.isActive,
      categoryId: record.categoryId,
      tenantId: record.tenantId,
      createdById: record.createdById,
    });
  }
}
