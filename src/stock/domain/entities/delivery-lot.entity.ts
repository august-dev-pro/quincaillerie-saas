import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';

export enum DeliveryStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export class DeliveryLot {
  markAsPartial(): void {
    if (
      this.status === DeliveryStatus.COMPLETED ||
      this.status === DeliveryStatus.CANCELLED
    ) {
      throw new DomainException(
        'Cannot mark as partial for completed or cancelled delivery',
      );
    }

    this.status = DeliveryStatus.PARTIAL;
    this.updatedAt = new Date();
  }

  updateUnitPrice(unitPrice: number): void {
    if (unitPrice <= 0) {
      throw new DomainException('Unit price must be greater than zero');
    }

    if (
      this.status === DeliveryStatus.COMPLETED ||
      this.status === DeliveryStatus.CANCELLED
    ) {
      throw new DomainException(
        'Cannot update unit price of completed or cancelled delivery',
      );
    }

    this.unitPrice = unitPrice;
    this.updatedAt = new Date();
  }
  constructor(
    private readonly id: UniqueEntityID,
    private reference: string,
    private readonly productId: UniqueEntityID,
    private readonly supplierId: UniqueEntityID,
    private quantity: number,
    private unitPrice: number,
    private status: DeliveryStatus,
    private invoiceNumber: string | null,
    private deliveryDate: Date,
    private readonly createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {
    this.validateDeliveryLot();
  }

  private validateDeliveryLot(): void {
    if (!this.reference || this.reference.trim().length === 0) {
      throw new DomainException('Delivery reference is required');
    }
    if (this.quantity <= 0) {
      throw new DomainException('Quantity must be greater than zero');
    }
    if (this.unitPrice <= 0) {
      throw new DomainException('Unit price must be greater than zero');
    }
    if (this.deliveryDate > new Date()) {
      throw new DomainException('Delivery date cannot be in the future');
    }
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getReference(): string {
    return this.reference;
  }

  getProductId(): string {
    return this.productId.toValue();
  }

  getSupplierId(): string {
    return this.supplierId.toValue();
  }

  getQuantity(): number {
    return this.quantity;
  }

  getUnitPrice(): number {
    return this.unitPrice;
  }

  getStatus(): DeliveryStatus {
    return this.status;
  }

  getInvoiceNumber(): string | null {
    return this.invoiceNumber;
  }

  getDeliveryDate(): Date {
    return new Date(this.deliveryDate);
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  // Business Logic
  updateQuantity(quantity: number): void {
    if (quantity <= 0) {
      throw new DomainException('Quantity must be greater than zero');
    }
    if (
      this.status === DeliveryStatus.COMPLETED ||
      this.status === DeliveryStatus.CANCELLED
    ) {
      throw new DomainException(
        'Cannot update quantity of completed or cancelled delivery',
      );
    }

    this.quantity = quantity;
    this.status = DeliveryStatus.PARTIAL;
    this.updatedAt = new Date();
  }

  markAsComplete(invoiceNumber?: string): void {
    if (this.status === DeliveryStatus.CANCELLED) {
      throw new DomainException('Cannot complete a cancelled delivery');
    }

    this.status = DeliveryStatus.COMPLETED;
    if (invoiceNumber) {
      this.invoiceNumber = invoiceNumber;
    }
    this.updatedAt = new Date();
  }

  cancel(): void {
    if (this.status === DeliveryStatus.COMPLETED) {
      throw new DomainException('Cannot cancel a completed delivery');
    }

    this.status = DeliveryStatus.CANCELLED;
    this.updatedAt = new Date();
  }

  calculateTotalPrice(): number {
    return this.quantity * this.unitPrice;
  }

  isDue(): boolean {
    return (
      this.deliveryDate < new Date() && this.status === DeliveryStatus.PENDING
    );
  }

  isLate(): boolean {
    const today = new Date();
    const dueDate = new Date(this.deliveryDate);
    return today > dueDate && this.status !== DeliveryStatus.COMPLETED;
  }

  // Factory method
  static create({
    id,
    reference,
    productId,
    supplierId,
    quantity,
    unitPrice,
    status = DeliveryStatus.PENDING,
    invoiceNumber = null,
    deliveryDate,
  }: {
    id?: string;
    reference: string;
    productId: string;
    supplierId: string;
    quantity: number;
    unitPrice: number;
    status?: DeliveryStatus;
    invoiceNumber?: string | null;
    deliveryDate: Date;
  }): DeliveryLot {
    return new DeliveryLot(
      new UniqueEntityID(id),
      reference,
      new UniqueEntityID(productId),
      new UniqueEntityID(supplierId),
      quantity,
      unitPrice,
      status,
      invoiceNumber,
      deliveryDate,
    );
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      reference: this.getReference(),
      productId: this.getProductId(),
      supplierId: this.getSupplierId(),
      quantity: this.getQuantity(),
      unitPrice: this.getUnitPrice(),
      status: this.getStatus(),
      invoiceNumber: this.getInvoiceNumber(),
      deliveryDate: this.getDeliveryDate(),
      createdAt: this.getCreatedAt(),
      updatedAt: this.getUpdatedAt(),
      totalPrice: this.calculateTotalPrice(),
    };
  }
}
