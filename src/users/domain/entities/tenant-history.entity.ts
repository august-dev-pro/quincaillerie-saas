// src/users/domain/entities/tenant-history.entity.ts
import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { UserRole } from '../enums/role.enum';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';

export enum TenantChangeType {
  CREATED = 'CREATED',
  UPDATED = 'UPDATED',
  DELETED = 'DELETED',
  APPROVED = 'APPROVED',
  SUBSCRIPTION_CHANGED = 'SUBSCRIPTION_CHANGED',
  ACTIVATION_CHANGED = 'ACTIVATION_CHANGED',
}


export interface ITenantChanges {
  field: string;
  oldValue?: any;
  newValue?: any;
}

export class TenantHistory {
  constructor(
    private readonly id: UniqueEntityID,
    private readonly tenantId: UniqueEntityID,
    private readonly userId: UniqueEntityID,
    private readonly userRole: UserRole,
    private readonly changeType: TenantChangeType,
    private readonly changes: ITenantChanges[],
    private readonly metadata?: Record<string, any>,
    private readonly createdAt: Date = new Date(),
  ) {
    this.validateChanges();
  }

  private validateChanges(): void {
    if (!Array.isArray(this.changes)) {
      throw new DomainException('Changes must be an array');
    }

    this.changes.forEach((change) => {
      if (!change.field) {
        throw new DomainException('Each change must have a field property');
      }
    });
  }

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getUserId(): string {
    return this.userId.toValue();
  }

  getUserRole(): UserRole {
    return this.userRole;
  }

  getChangeType(): TenantChangeType {
    return this.changeType;
  }

  getChanges(): ITenantChanges[] {
    return [...this.changes];
  }

  getMetadata(): Record<string, any> | undefined {
    return this.metadata ? { ...this.metadata } : undefined;
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  // Factory method
  static create({
    id,
    tenantId,
    userId,
    userRole,
    changeType,
    changes,
    metadata,
  }: {
    id?: string;
    tenantId: string;
    userId: string;
    userRole: UserRole;
    changeType: TenantChangeType;
    changes: ITenantChanges[];
    metadata?: Record<string, any>;
  }): TenantHistory {
    return new TenantHistory(
      new UniqueEntityID(id),
      new UniqueEntityID(tenantId),
      new UniqueEntityID(userId),
      userRole,
      changeType,
      changes,
      metadata,
    );
  }

  // Utility methods
  hasFieldChange(fieldName: string): boolean {
    return this.changes.some((change) => change.field === fieldName);
  }

  getFieldChange(fieldName: string): ITenantChanges | undefined {
    return this.changes.find((change) => change.field === fieldName);
  }

  isCreatedBy(userId: string): boolean {
    return this.userId.toValue() === userId;
  }

  wasCreatedAfter(date: Date): boolean {
    return this.createdAt > date;
  }

  wasCreatedBefore(date: Date): boolean {
    return this.createdAt < date;
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      tenantId: this.getTenantId(),
      userId: this.getUserId(),
      userRole: this.getUserRole(),
      changeType: this.getChangeType(),
      changes: this.getChanges(),
      metadata: this.getMetadata(),
      createdAt: this.getCreatedAt(),
    };
  }
}
