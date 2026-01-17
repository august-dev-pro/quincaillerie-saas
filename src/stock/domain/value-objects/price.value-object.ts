export class Price {
  private readonly value: number;

  private constructor(amount: number) {
    this.validate(amount);
    this.value = Number(amount.toFixed(2));
  }

  private validate(amount: number): void {
    if (isNaN(amount)) {
      throw new Error('Price must be a number');
    }
    if (amount < 0) {
      throw new Error('Price cannot be negative');
    }
  }

  static create(amount: number): Price {
    return new Price(amount);
  }

  getValue(): number {
    return this.value;
  }

  add(price: Price): Price {
    return Price.create(this.value + price.getValue());
  }

  subtract(price: Price): Price {
    return Price.create(this.value - price.getValue());
  }

  multiply(quantity: number): Price {
    return Price.create(this.value * quantity);
  }
}
