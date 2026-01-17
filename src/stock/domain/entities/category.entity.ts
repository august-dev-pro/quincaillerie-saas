import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';

export class Category {
  updateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException('Category name is required');
    }

    this.name = name.trim();
    this.updatedAt = new Date();
  }

  updateDescription(description: string | null): void {
    // Allow null description, but trim string descriptions
    if (description !== null && description.trim().length === 0) {
      throw new DomainException(
        'Category description cannot be an empty string',
      );
    }

    this.description = description ? description.trim() : null;
    this.updatedAt = new Date();
  }
  constructor(
    private readonly id: UniqueEntityID,
    private name: string,
    private description: string | null,
    private readonly tenantId: UniqueEntityID,
    private readonly createdById: UniqueEntityID,
    private parentId: UniqueEntityID | null,
    private isActive: boolean = true,
    private readonly createdAt: Date = new Date(),
    private updatedAt: Date = new Date(),
  ) {
    this.validateCategory();
  }

  private validateCategory(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new DomainException('Category name is required');
    }
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getName(): string {
    return this.name;
  }

  getDescription(): string | null {
    return this.description;
  }

  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getCreatedById(): string {
    return this.createdById.toValue();
  }

  getParentId(): string | null {
    return this.parentId?.toValue() || null;
  }

  isActiveCategory(): boolean {
    return this.isActive;
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  getUpdatedAt(): Date {
    return new Date(this.updatedAt);
  }

  // Business Logic
  updateDetails(name: string, description: string | null): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException('Category name is required');
    }
    this.name = name;
    this.description = description;
    this.updatedAt = new Date();
  }

  setParent(parentId: string | null): void {
    this.parentId = parentId ? new UniqueEntityID(parentId) : null;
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

  isChildOf(categoryId: string): boolean {
    return this.parentId?.toValue() === categoryId;
  }

  // Factory method
  static create({
    id,
    name,
    description,
    tenantId,
    createdById,
    parentId = null,
    isActive = true,
  }: {
    id?: string;
    name: string;
    description?: string | null;
    tenantId: string;
    createdById: string;
    parentId?: string | null;
    isActive?: boolean;
  }): Category {
    return new Category(
      new UniqueEntityID(id),
      name,
      description || null,
      new UniqueEntityID(tenantId),
      new UniqueEntityID(createdById),
      parentId ? new UniqueEntityID(parentId) : null,
      isActive,
    );
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      name: this.getName(),
      description: this.getDescription(),
      tenantId: this.getTenantId(),
      createdById: this.getCreatedById(),
      parentId: this.getParentId(),
      isActive: this.isActiveCategory(),
      createdAt: this.getCreatedAt(),
      updatedAt: this.getUpdatedAt(),
    };
  }
}
