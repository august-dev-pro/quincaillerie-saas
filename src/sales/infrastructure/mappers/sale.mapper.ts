import { Inject, Injectable } from '@nestjs/common';
import { Sale } from '../../domain/entities/Sale.entity';
import { ProductSold } from 'src/sales/domain/entities/productSolt.entity';
import { IProductRepository } from 'src/stock/domain/ports/repositories/product-repository.interface';

@Injectable()
export class SaleMapper {
  // Converts Sale entity to persistence format
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
  ) {}

  async toPersistence(sale: Sale): Promise<any> {
    // console.log('sale send to the mapper: ', sale);

    const saleJson = sale.toJSON();
    // console.log('saleJson: ', saleJson);

    // console.log('mapper set data :', saleJson);
    const products = await Promise.all(
      saleJson.products.map(async (product: any) => {
        if (typeof product === 'string') {
          try {
            product = JSON.parse(product);
          } catch (error) {
            throw new Error(
              `Erreur lors de la désérialisation du produit : ${product}. ${error.message}`,
            );
          }
        }

        // Validation des données du produit
        if (!product.productId || !product.quantity || !product.price) {
          throw new Error(
            `Données de produit manquantes ou invalides : ${JSON.stringify(product)}`,
          );
        }

        // Vérification et mise à jour du stock
        const productInStock = await this.productRepository.findById(
          product.productId,
        );
        if (!productInStock) {
          throw new Error(`Produit introuvable : ${product.productId}`);
        }

        const updatedStock = productInStock.getQuantity() - product.quantity;
        if (updatedStock < 0) {
          throw new Error(
            `Stock insuffisant pour le produit : ${product.productId}`,
          );
        }

        productInStock.updateStock(-product.quantity);

        await this.productRepository.update(productInStock);

        const total = product.quantity * productInStock.getSellingPrice();
        const productEntity = ProductSold.create({
          productId: product.productId,
          saleId: saleJson.id,
          quantity: product.quantity,
          price: productInStock.getSellingPrice(),
          totalAmount: total,
          name: productInStock.getName(),
        });

        return {
          id: productEntity.getId(),
          productId: productEntity.getProductId(),
          name: productEntity.getName(),
          quantity: productEntity.getQuantity(),
          price: productEntity.getPrice(),
          totalAmount: productEntity.getTotalPrice(),
        };
      }),
    );

    return {
      tenantId: saleJson.tenantId,
      cashierId: saleJson.cashierId,
      paymentMethod: saleJson.paymentMethod,
      paymentStatus: saleJson.paymentStatus,
      totalAmount: saleJson.totalAmount,
      products: { create: products },
      saleType: saleJson.saleType,
      clientId: saleJson.clientId,
    };
  }

  toDomain(record: any): any {
    const sale = Sale.create({
      id: record.id,
      tenantId: record.tenantId,
      cashierId: record.cashierId,
      paymentMethod: record.paymentMethod,
      paymentStatus: record.paymentStatus,
      totalAmount: record.totalAmount,
      products: record.products,
      createdAt: new Date(record.createdAt),
      updatedAt: new Date(record.updatedAt),
      saleType: record.saleType,
      clientId: record.clientId,
    });

    return sale;
  }
}
