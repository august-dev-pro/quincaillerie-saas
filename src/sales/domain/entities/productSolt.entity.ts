import { UniqueEntityID } from 'src/core/domain/value-objects/id.value-object';
import { Product } from 'src/stock/domain/entities/product.entity';

export class ProductSold {
  private readonly id: UniqueEntityID;
  private readonly productId: UniqueEntityID;
  private name: string;
  private saleId?: string;
  private quantity: number;
  private price: number;
  private totalAmount: number;

  constructor(
    id: UniqueEntityID,
    productId: UniqueEntityID,
    name: string,
    quantity: number,
    price: number,
    totalAmount: number,
    saleId?: string,
  ) {
    this.id = id;
    this.productId = productId;
    this.name = name;
    this.quantity = quantity;
    this.price = price;
    this.saleId = saleId;
    this.totalAmount = totalAmount;
  }

  // Factory method to create ProductSold
  static create({
    id,
    productId,
    name,
    saleId,
    quantity,
    price,
    totalAmount,
  }: {
    id?: string;
    productId: string;
    name: string;
    saleId: string;
    quantity: number;
    price: number;
    totalAmount: number;
  }): ProductSold {
    return new ProductSold(
      id ? new UniqueEntityID(id) : new UniqueEntityID(),
      new UniqueEntityID(productId),
      name,
      quantity,
      price,
      totalAmount,
      saleId,
    );
  }

  // Getter methods
  getId(): string {
    return this.id.toValue();
  }

  getProductId(): string {
    return this.productId.toValue();
  }

  getSaleId(): string {
    return this.saleId;
  }

  getQuantity(): number {
    return this.quantity;
  }

  getPrice(): number {
    return this.price;
  }
  getName(): string {
    return this.name;
  }

  updatePrice(newPrice) {
    this.price = newPrice;
  }

  // Method to calculate total price for the product sold
  getTotalPrice(): number {
    return this.quantity * this.price;
  }

  // Convert to JSON representation
  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      productId: this.getProductId(),
      saleId: this.getSaleId(),
      quantity: this.getQuantity(),
      price: this.getPrice(),
      totalPrice: this.getTotalPrice(),
    };
  }
}
