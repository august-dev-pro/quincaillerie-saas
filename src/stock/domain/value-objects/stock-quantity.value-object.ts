export class StockQuantity {
  private readonly value: number;

  private constructor(quantity: number) {
    this.validate(quantity);
    this.value = quantity;
  }

  private validate(quantity: number): void {
    if (!Number.isInteger(quantity)) {
      throw new Error('Stock quantity must be an integer');
    }
    if (quantity < 0) {
      throw new Error('Stock quantity cannot be negative');
    }
  }

  static create(quantity: number): StockQuantity {
    return new StockQuantity(quantity);
  }

  getValue(): number {
    return this.value;
  }

  add(quantity: number): StockQuantity {
    return StockQuantity.create(this.value + quantity);
  }

  subtract(quantity: number): StockQuantity {
    return StockQuantity.create(this.value - quantity);
  }

  isLessThan(threshold: number): boolean {
    return this.value < threshold;
  }
}
