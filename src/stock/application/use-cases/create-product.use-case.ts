import { Inject, Injectable } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/repositories/product-repository.interface';
import { ICategoryRepository } from '../../domain/ports/repositories/category-repository.interface';
import { Product } from '../../domain/entities/product.entity';
import { CreateProductDto } from '../dtos/create-product.dto';
import { BusinessRuleValidationException } from '../../../core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    @Inject('ICategoryRepository')
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    dto: CreateProductDto,
    userId: string,
    tenantId: string,
  ): Promise<Product> {
    // Vérifier si la catégorie existe
    const category = await this.categoryRepository.findById(dto.categoryId);
    if (!category) {
      throw new BusinessRuleValidationException('Catégorie non trouvée');
    }

    // Vérifier si le SKU est unique
    const existingProduct = await this.productRepository.findBySku(
      dto.sku,
      tenantId,
    );
    if (existingProduct) {
      throw new BusinessRuleValidationException(
        'Ce SKU de produit existe déjà',
      );
    }

    // Créer l'entité de produit
    const product = Product.create({
      sku: dto.sku,
      name: dto.name,
      description: dto.description,
      purchasePrice: dto.purchasePrice,
      sellingPrice: dto.sellingPrice,
      quantity: dto.quantity,
      minStock: dto.minStock || 10,
      imageUrl: dto.imageUrl,
      categoryId: dto.categoryId,
      tenantId: tenantId,
      createdById: userId,
    });

    // Valider les règles métier
    this.validateProductCreation(product);

    // Sauvegarder le produit
    return this.productRepository.create(product);
  }

  private validateProductCreation(product: Product): void {
    // Validations supplémentaires des règles métier
    if (product.getSellingPrice() <= product.getPurchasePrice()) {
      throw new BusinessRuleValidationException(
        "Le prix de vente doit être supérieur au prix d'achat",
      );
    }

    if (product.getQuantity() < 0) {
      throw new BusinessRuleValidationException(
        'La quantité initiale ne peut pas être négative',
      );
    }
  }
}
