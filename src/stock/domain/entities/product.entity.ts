import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';

export class Product {
  updateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException('Product name is required');
    }

    this.name = name.trim();
    this.updatedAt = new Date();
  }

  updateDescription(description: string): void {
    if (!description || description.trim().length === 0) {
      throw new DomainException('Product description cannot be empty');
    }

    this.description = description.trim();
    this.updatedAt = new Date();
  }

  updateImageUrl(imageUrl: string): void {
    // Optional validation for URL format if needed
    this.imageUrl = imageUrl;
    this.updatedAt = new Date();
  }

  updateCategory(categoryId: string): void {
    if (!categoryId) {
      throw new DomainException('Category ID is required');
    }

    this.categoryId = new UniqueEntityID(categoryId);
    this.updatedAt = new Date();
  }
  setStock(quantity: number): void {
    if (quantity < 0) {
      throw new DomainException('Stock quantity cannot be negative');
    }

    this.quantity = quantity;
    this.updatedAt = new Date();
  }
  constructor(
    private readonly id: UniqueEntityID,
    private sku: string,
    private name: string,
    private description: string,
    private purchasePrice: number,
    private sellingPrice: number,
    private quantity: number,
    private minStock: number,
    private imageUrl: string | null,
    private isActive: boolean,
    private categoryId: UniqueEntityID,
    private tenantId: UniqueEntityID,
    private createdById: UniqueEntityID,
    private readonly createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {
    this.validateProduct();
  }

  private validateProduct(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new DomainException('Product name is required');
    }
    if (this.purchasePrice < 0) {
      throw new DomainException('Purchase price cannot be negative');
    }
    if (this.sellingPrice < 0) {
      throw new DomainException('Selling price cannot be negative');
    }
    if (this.quantity < 0) {
      throw new DomainException('Quantity cannot be negative');
    }
    if (this.minStock < 0) {
      throw new DomainException('Minimum stock cannot be negative');
    }
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getSku(): string {
    return this.sku;
  }

  getName(): string {
    return this.name;
  }

  getDescription(): string {
    return this.description;
  }

  getPurchasePrice(): number {
    return this.purchasePrice;
  }

  getSellingPrice(): number {
    return this.sellingPrice;
  }

  getQuantity(): number {
    return this.quantity;
  }

  getMinStock(): number {
    return this.minStock;
  }

  getImageUrl(): string | null {
    return this.imageUrl;
  }

  isProductActive(): boolean {
    return this.isActive;
  }

  getCategoryId(): string {
    return this.categoryId.toValue();
  }

  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getCreatedById(): string {
    return this.createdById.toValue();
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  // Business Logic
  updateStock(quantity: number): void {
    const newQuantity = this.quantity + quantity;
    if (newQuantity < 0) {
      throw new DomainException('Cannot reduce stock below zero');
    }
    this.quantity = newQuantity;
    this.updatedAt = new Date();
  }

  isLowStock(): boolean {
    return this.quantity <= this.minStock;
  }

  isOutOfStock(): boolean {
    return this.quantity === 0;
  }

  setMinStock(minStock: number): void {
    if (minStock < 0) {
      throw new DomainException('Minimum stock cannot be negative');
    }
    this.minStock = minStock;
    this.updatedAt = new Date();
  }

  updatePrices(purchasePrice: number, sellingPrice: number): void {
    if (purchasePrice < 0 || sellingPrice < 0) {
      throw new DomainException('Prices cannot be negative');
    }
    if (sellingPrice < purchasePrice) {
      throw new DomainException(
        'Selling price cannot be lower than purchase price',
      );
    }
    this.purchasePrice = purchasePrice;
    this.sellingPrice = sellingPrice;
    this.updatedAt = new Date();
  }

  calculateMargin(): number {
    return this.sellingPrice - this.purchasePrice;
  }

  calculateMarginPercentage(): number {
    if (this.purchasePrice === 0) return 0;
    return (
      ((this.sellingPrice - this.purchasePrice) / this.purchasePrice) * 100
    );
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  activate(): void {
    this.isActive = true;
    this.updatedAt = new Date();
  }

  // Factory method
  static create({
    id,
    sku,
    name,
    description,
    purchasePrice,
    sellingPrice,
    quantity,
    minStock = 10,
    imageUrl = null,
    isActive = true,
    categoryId,
    tenantId,
    createdById,
  }: {
    id?: string;
    sku: string;
    name: string;
    description: string;
    purchasePrice: number;
    sellingPrice: number;
    quantity: number;
    minStock?: number;
    imageUrl?: string | null;
    isActive?: boolean;
    categoryId: string;
    tenantId: string;
    createdById: string;
  }): Product {
    return new Product(
      new UniqueEntityID(id),
      sku,
      name,
      description,
      purchasePrice,
      sellingPrice,
      quantity,
      minStock,
      imageUrl,
      isActive,
      new UniqueEntityID(categoryId),
      new UniqueEntityID(tenantId),
      new UniqueEntityID(createdById),
    );
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      sku: this.getSku(),
      name: this.getName(),
      description: this.getDescription(),
      purchasePrice: this.getPurchasePrice(),
      sellingPrice: this.getSellingPrice(),
      quantity: this.getQuantity(),
      minStock: this.getMinStock(),
      imageUrl: this.getImageUrl(),
      isActive: this.isProductActive(),
      categoryId: this.getCategoryId(),
      tenantId: this.getTenantId(),
      createdById: this.getCreatedById(),
      createdAt: this.getCreatedAt(),
      updatedAt: this.getUpdatedAt(),
    };
  }
}
