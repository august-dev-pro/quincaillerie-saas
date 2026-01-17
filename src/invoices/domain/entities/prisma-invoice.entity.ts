import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { BusinessRuleValidationException } from '../../../core/domain/exceptions/business-rule-validation.exception';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';
import { ProductSold } from 'src/sales/domain/entities/productSolt.entity';
import { ProductSoldDto } from 'src/sales/application/dtos/create-sale.dto';

export class Invoice {
  private readonly id: UniqueEntityID;
  private readonly saleId: UniqueEntityID;
  private discount: number;
  private tax: number;
  private totalNet: number;
  private paymentMethod: string;
  private amountPaid: number;
  private change: number;
  private products: ProductSoldDto[];
  private readonly issuedAt: Date;
  private clientId?: UniqueEntityID | null;

  constructor(
    id: UniqueEntityID,
    saleId: UniqueEntityID,
    totalNet: number,
    amountPaid: number,
    paymentMethod: string,
    change: number,
    discount: number = 0,
    tax: number = 0,
    issuedAt: Date = new Date(),
    clientId?: UniqueEntityID | null,
  ) {
    if (totalNet < 0) {
      throw new DomainException('Total net amount must be positive');
    }

    if (amountPaid < 0) {
      throw new DomainException('Amount paid must be positive');
    }

    if (change < 0) {
      throw new DomainException('Change cannot be negative');
    }

    this.id = id;
    this.saleId = saleId;
    this.totalNet = totalNet;
    this.amountPaid = amountPaid;
    this.paymentMethod = paymentMethod;
    this.change = change;
    this.discount = discount;
    this.tax = tax;
    this.issuedAt = issuedAt;
    this.clientId = clientId || null;
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getSaleId(): string {
    return this.saleId.toValue();
  }

  getDiscount(): number {
    return this.discount;
  }

  getTax(): number {
    return this.tax;
  }

  getTotalNet(): number {
    return this.totalNet;
  }

  getAmountPaid(): number {
    return this.amountPaid;
  }

  getChange(): number {
    return this.change;
  }

  getIssuedAt(): Date {
    return new Date(this.issuedAt);
  }

  getclientId(): string | null {
    return this.clientId ? this.clientId.toValue() : null;
  }
  getpaymentMethod(): string {
    return this.paymentMethod;
  }
  getProducts(): ProductSoldDto[] {
    return this.products;
  }

  updateDiscount(newDiscount: number): void {
    if (newDiscount < 0) {
      throw new BusinessRuleValidationException('Discount cannot be negative');
    }
    this.discount = newDiscount;
  }

  updateTax(newTax: number): void {
    if (newTax < 0) {
      throw new BusinessRuleValidationException('Tax cannot be negative');
    }
    this.tax = newTax;
  }

  updateTotalNet(newTotalNet: number): void {
    if (newTotalNet < 0) {
      throw new DomainException('Total net amount must be positive');
    }
    this.totalNet = newTotalNet;
  }

  updateAmountPaid(newAmountPaid: number): void {
    if (newAmountPaid < 0) {
      throw new DomainException('Amount paid must be positive');
    }
    this.amountPaid = newAmountPaid;
  }

  updateChange(newChange: number): void {
    if (newChange < 0) {
      throw new DomainException('Change cannot be negative');
    }
    this.change = newChange;
  }

  updateUser(clientId: string | null): void {
    this.clientId = clientId ? new UniqueEntityID(clientId) : null;
  }

  // Factory method
  static create({
    id,
    saleId,
    totalNet,
    paymentMethod,
    amountPaid,
    change,
    discount = 0,
    tax = 0,
    issuedAt = new Date(),
    clientId,
  }: {
    id?: string;
    saleId: string;
    totalNet: number;
    paymentMethod: string;
    amountPaid: number;
    change: number;
    discount?: number;
    tax?: number;
    issuedAt?: Date;
    clientId?: string | null;
  }): Invoice {
    return new Invoice(
      new UniqueEntityID(id),
      new UniqueEntityID(saleId),
      totalNet,
      amountPaid,
      paymentMethod,
      change,
      discount,
      tax,
      issuedAt,
      clientId ? new UniqueEntityID(clientId) : null,
    );
  }

  // Conversion en JSON
  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      saleId: this.getSaleId(),
      discount: this.getDiscount(),
      tax: this.getTax(),
      totalNet: this.getTotalNet(),
      paymentMethod: this.getpaymentMethod(),
      amountPaid: this.getAmountPaid(),
      change: this.getChange(),
      issuedAt: this.getIssuedAt(),
      clientId: this.getclientId(),
    };
  }
}
