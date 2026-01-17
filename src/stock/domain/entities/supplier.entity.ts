import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';
import { EmailAddress } from '../../../core/domain/value-objects/email.value-object';

export class Supplier {
  updateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException('Supplier name is required');
    }

    this.name = name.trim();
    this.updatedAt = new Date();
  }

  updateEmail(email: string): void {
    // Using the EmailAddress value object for validation
    this.email = EmailAddress.create(email);
    this.updatedAt = new Date();
  }

  updatePhone(phone: string): void {
    if (!phone || phone.trim().length === 0) {
      throw new DomainException('Supplier phone is required');
    }

    this.phone = phone.trim();
    this.updatedAt = new Date();
  }

  updateAddress(address: string): void {
    if (!address || address.trim().length === 0) {
      throw new DomainException('Supplier address is required');
    }

    this.address = address.trim();
    this.updatedAt = new Date();
  }
  constructor(
    private readonly id: UniqueEntityID,
    private name: string,
    private email: EmailAddress,
    private phone: string,
    private address: string,
    private readonly tenantId: UniqueEntityID,
    private readonly createdById: UniqueEntityID,
    private isActive: boolean = true,
    private readonly createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {
    this.validateSupplier();
  }

  private validateSupplier(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new DomainException('Supplier name is required');
    }
    if (!this.phone || this.phone.trim().length === 0) {
      throw new DomainException('Supplier phone is required');
    }
    if (!this.address || this.address.trim().length === 0) {
      throw new DomainException('Supplier address is required');
    }
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getName(): string {
    return this.name;
  }

  getEmail(): string {
    return this.email.toValue();
  }

  getPhone(): string {
    return this.phone;
  }

  getAddress(): string {
    return this.address;
  }

  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getCreatedById(): string {
    return this.createdById.toValue();
  }

  isActiveSupplier(): boolean {
    return this.isActive;
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  // Business Logic
  updateDetails(
    name: string,
    email: string,
    phone: string,
    address: string,
  ): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException('Supplier name is required');
    }
    if (!phone || phone.trim().length === 0) {
      throw new DomainException('Supplier phone is required');
    }
    if (!address || address.trim().length === 0) {
      throw new DomainException('Supplier address is required');
    }

    this.name = name;
    this.email = EmailAddress.create(email);
    this.phone = phone;
    this.address = address;
    this.updatedAt = new Date();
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
    name,
    email,
    phone,
    address,
    tenantId,
    createdById,
    isActive = true,
  }: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    tenantId: string;
    createdById: string;
    isActive?: boolean;
  }): Supplier {
    return new Supplier(
      new UniqueEntityID(id),
      name,
      EmailAddress.create(email),
      phone,
      address,
      new UniqueEntityID(tenantId),
      new UniqueEntityID(createdById),
      isActive,
    );
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      name: this.getName(),
      email: this.getEmail(),
      phone: this.getPhone(),
      address: this.getAddress(),
      tenantId: this.getTenantId(),
      createdById: this.getCreatedById(),
      isActive: this.isActiveSupplier(),
      createdAt: this.getCreatedAt(),
      updatedAt: this.getUpdatedAt(),
    };
  }
}
