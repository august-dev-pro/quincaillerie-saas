import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';

export class Tenant {
  constructor(
    private readonly id: UniqueEntityID,
    private name: string,
    private address: string,
    private phone: string,
    private isActive: boolean = true,
    private subscriptionExpiresAt: Date,
    createdAt?: Date,
    updatedAt?: Date,
  ) {}

  getId(): string {
    return this.id.toValue();
  }

  getName(): string {
    return this.name;
  }

  getAddress(): string {
    return this.address;
  }

  getPhone(): string {
    return this.phone;
  }

  isActiveTenant(): boolean {
    return this.isActive && this.subscriptionExpiresAt > new Date();
  }

  getSubscriptionExpiresAt(): Date {
    return this.subscriptionExpiresAt;
  }

  deactivate(): void {
    this.isActive = false;
  }

  activate(): void {
    this.isActive = true;
  }

  updateSubscription(expiresAt: Date): void {
    this.subscriptionExpiresAt = expiresAt;
  }

  // Factory method
  static create({
    id,
    name,
    address,
    phone,
    subscriptionExpiresAt,
    createdAt,
    updatedAt,
  }: {
    id?: string;
    name: string;
    address: string;
    phone: string;
    subscriptionExpiresAt: Date;
    createdAt?: Date;
    updatedAt?: Date;
  }): Tenant {
    return new Tenant(
      new UniqueEntityID(id),
      name,
      address,
      phone,
      true,
      subscriptionExpiresAt,
      createdAt,
      updatedAt,
    );
  }
}
