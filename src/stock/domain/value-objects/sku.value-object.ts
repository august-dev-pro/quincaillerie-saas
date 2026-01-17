export class SKU {
  private readonly value: string;

  private constructor(sku: string) {
    this.validate(sku);
    this.value = sku.toUpperCase().trim();
  }

  private validate(sku: string): void {
    if (!sku || sku.trim().length === 0) {
      throw new Error('SKU cannot be empty');
    }
    // Optional: Add more specific SKU format validation if needed
  }

  static create(sku: string): SKU {
    return new SKU(sku);
  }

  toValue(): string {
    return this.value;
  }

  equals(other: SKU): boolean {
    return this.value === other.toValue();
  }
}
