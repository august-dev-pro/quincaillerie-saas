import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';
import { ProductSold } from './productSolt.entity';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { ProductSoldDto } from 'src/sales/application/dtos/create-sale.dto';
import { SaleTypeEnum } from '../enums/saleType.enum';

export class Sale {
  // Méthode pour mettre à jour le caissier

  // Méthode pour mettre à jour le mode de paiement
  updatePaymentMethod(newPaymentMethod: string): void {
    if (!newPaymentMethod) {
      throw new BusinessRuleValidationException(
        'Payment method cannot be empty',
      );
    }
    this.paymentMethod = newPaymentMethod;
    this.setUpdatedAt(new Date());
  }

  // Méthode pour mettre à jour les produits
  /*   updateProducts(newProducts: ProductSold[]): void {
    if (!newProducts || newProducts.length === 0) {
      throw new BusinessRuleValidationException(
        'A sale must include at least one product',
      );
    }

    // Validation des produits (quantité et prix)
    newProducts.forEach((product) => {
      if (product.getQuantity() <= 0) {
        throw new BusinessRuleValidationException(
          `Invalid quantity for product ID ${product.getId()}`,
        );
      }
      if (product.getPrice() <= 0) {
        throw new BusinessRuleValidationException(
          `Invalid price for product ID ${product.getId()}`,
        );
      }
    });

    this.products = newProducts;
    this.setUpdatedAt(new Date());
  } */
  updateProducts(newProducts: ProductSoldDto[]): void {
    newProducts.forEach((product) => {
      const backendQuantity = product.quantity; // Quantité depuis le backend

      if (backendQuantity <= 0) {
        throw new BusinessRuleValidationException(
          `Invalid product data for product ID ${product.productId}`,
        );
      }
    });

    this.products = newProducts;
    this.setUpdatedAt(new Date());
  }

  // Méthode pour mettre à jour la date de modification
  setUpdatedAt(date: Date): void {
    if (!date) {
      throw new BusinessRuleValidationException('Updated date cannot be null');
    }
    this.updatedAt = date;
  }

  // Méthode pour calculer le total de la vente
  getTotal(): number {
    return this.products.reduce(
      (total, product) => total + product.price * product.quantity,
      0,
    );
  }

  private readonly id: UniqueEntityID;
  private readonly tenantId: UniqueEntityID;
  private readonly cashierId: UniqueEntityID;
  private totalAmount: number;
  private paymentMethod: string;
  private paymentStatus: string;
  private products: ProductSoldDto[]; // Ajout de la relation avec ProductSold
  private readonly createdAt: Date;
  private updatedAt: Date;
  private readonly saleType?: SaleTypeEnum;
  private clientId?: UniqueEntityID | null;

  constructor(
    id: UniqueEntityID,
    tenantId: UniqueEntityID,
    cashierId: UniqueEntityID,
    paymentMethod: string,
    paymentStatus: string,
    totalAmount: number,
    products: ProductSoldDto[] = [], // Par défaut, un tableau vide pour les produits
    createdAt: Date,
    updatedAt: Date,
    saleType?: SaleTypeEnum,
    clientId?: UniqueEntityID | null,
  ) {
    if (totalAmount < 0) {
      throw new DomainException('Total amount must be positive');
    }

    if (!paymentMethod || paymentMethod.trim().length === 0) {
      throw new DomainException('Payment method is required');
    }

    this.id = id;
    this.tenantId = tenantId;
    this.cashierId = cashierId;
    this.paymentMethod = paymentMethod.trim();
    this.paymentStatus = paymentStatus.trim();
    this.totalAmount = totalAmount;
    this.products = products; // Initialisation des produits
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.saleType = saleType;
    this.clientId = clientId instanceof UniqueEntityID ? clientId : null;
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getCashierId(): string {
    return this.cashierId.toValue();
  }
  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getSaleType(): SaleTypeEnum | null {
    return this.saleType ?? null;
  }

  getClientId(): string | null {
    return this.clientId ? this.clientId.toValue() : null;
  }

  // Dans le constructeur

  getTotalAmount(): number {
    const totalAmount = this.products.reduce((sum, product) => {
      const totalAmount = product.price * product.quantity;
      return sum + totalAmount;
    }, 0);
    return totalAmount;
  }
  /*  getTotalAmount(): number {
    const totalAmount = this.products.reduce((sum, product) => {
      // Supposons que product.getPrice() et product.getQuantity() soient des méthodes fiables
      const price = product.getPrice(); // Récupérer le prix depuis le backend
      const quantity = product.getQuantity(); // Récupérer la quantité depuis le backend
      return sum + price * quantity;
    }, 0);

    return totalAmount;
  } */

  getFrontTotalAmount(): number {
    return this.totalAmount;
  }

  getPaymentMethod(): string {
    return this.paymentMethod;
  }

  getPaymentStatus(): string {
    return this.paymentStatus;
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  getProducts(): ProductSoldDto[] {
    // Vérifier si tous les produits sont des instances de ProductSold
    /*  this.products.forEach((product) => {
      if (!(product instanceof ProductSold)) {
        throw new Error('Product is not an instance of ProductSold');
      }
    }); */

    return this.products;
  }

  // Méthodes métier
  updatePaymentStatus(newStatus: string): void {
    if (!newStatus || newStatus.trim().length === 0) {
      throw new DomainException('Payment status is required');
    }

    this.paymentStatus = newStatus.trim();
    this.updatedAt = new Date();
  }

  updateClient(clientId: string | null): void {
    this.clientId = clientId ? new UniqueEntityID(clientId) : null;
    this.updatedAt = new Date();
  }

  updateTotalAmount(newAmount: number): void {
    if (newAmount < 0) {
      throw new DomainException('Total amount must be positive');
    }

    this.totalAmount = newAmount;
    this.updatedAt = new Date();
  }

  addProduct(product: ProductSoldDto): void {
    this.products.push(product);
    this.updatedAt = new Date();
  }

  // Factory method
  static create({
    id,
    tenantId,
    cashierId,
    paymentMethod,
    paymentStatus,
    totalAmount,
    products,
    createdAt,
    updatedAt,
    saleType,
    clientId,
  }: {
    id?: string;
    tenantId: string;
    cashierId: string;
    paymentMethod: string;
    paymentStatus: string;
    totalAmount: number;
    products: ProductSoldDto[];
    createdAt: Date;
    updatedAt: Date;
    saleType?: SaleTypeEnum;
    clientId?: string | null;
  }): Sale {
    return new Sale(
      new UniqueEntityID(id),
      new UniqueEntityID(tenantId),
      new UniqueEntityID(cashierId),
      paymentMethod,
      paymentStatus,
      totalAmount,
      products,
      createdAt,
      updatedAt,
      saleType,
      clientId ? new UniqueEntityID(clientId) : null,
    );
  }
  /*  validateTotalAmountConsistency(): void {
    const backendTotal = this.getTotalAmount();
    const frontTotal = this.getFrontTotalAmount();

    if (backendTotal !== frontTotal) {
      throw new BusinessRuleValidationException(
        `Total amount mismatch: backend (${backendTotal}) vs frontend (${frontTotal})`,
      );
    }
  } */
  // Conversion en JSON
  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      clientId: this.getClientId(),
      tenantId: this.getTenantId(),
      cashierId: this.getCashierId(),
      totalAmount: this.getTotalAmount(),
      paymentMethod: this.getPaymentMethod(),
      paymentStatus: this.getPaymentStatus(),
      products: this.getProducts().map((product) => product),
      createdAt: this.getCreatedAt(),
      updatedAt: this.getUpdatedAt(),
    };
  }
}
