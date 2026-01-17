import { DomainException } from 'src/core/domain/exceptions/domain.exception';
import { UniqueEntityID } from 'src/core/domain/value-objects/id.value-object';
import { UserRole } from '../enums/role.enum';

export enum DeletionRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class TenantDeletionRequest {
  constructor(
    private readonly id: UniqueEntityID,
    private readonly tenantId: UniqueEntityID,
    private readonly requestedBy: UniqueEntityID,
    private readonly requestedByRole: UserRole,
    private approvals: Map<UserRole, { userId: string; date: Date }>,
    private status: DeletionRequestStatus = DeletionRequestStatus.PENDING,
    private readonly createdAt: Date = new Date(),
  ) {}

  // Getters
  getId(): string {
    return this.id.toValue();
  }

  getTenantId(): string {
    return this.tenantId.toValue();
  }

  getRequestedById(): string {
    return this.requestedBy.toValue();
  }

  getRequestedByRole(): UserRole {
    return this.requestedByRole;
  }

  getApprovals(): Record<string, { userId: string; date: Date }> {
    const approvalsObject: Record<string, { userId: string; date: Date }> = {};
    this.approvals.forEach((value, key) => {
      approvalsObject[key] = value;
    });
    return approvalsObject;
  }

  getStatus(): DeletionRequestStatus {
    return this.status;
  }

  getCreatedAt(): Date {
    return new Date(this.createdAt);
  }

  // Business Logic
  approve(userId: string, userRole: UserRole): void {
    if (this.status !== DeletionRequestStatus.PENDING) {
      throw new DomainException('Cannot approve a non-pending request');
    }
    this.approvals.set(userRole, { userId, date: new Date() });
    this.checkAllApprovalsReceived();
  }

  reject(userId: string, userRole: UserRole): void {
    if (this.status !== DeletionRequestStatus.PENDING) {
      throw new DomainException('Cannot reject a non-pending request');
    }
    this.status = DeletionRequestStatus.REJECTED;
  }

  hasApprovalFrom(role: UserRole): boolean {
    return this.approvals.has(role);
  }

  private checkAllApprovalsReceived(): void {
    const requiredRoles = [
      UserRole.TENANT_OWNER,
      UserRole.TENANT_ADMIN,
      UserRole.SUPER_ADMIN,
    ];

    const hasAllApprovals = requiredRoles.every((role) =>
      this.approvals.has(role),
    );

    if (hasAllApprovals) {
      this.status = DeletionRequestStatus.APPROVED;
    }
  }

  isApproved(): boolean {
    return this.status === DeletionRequestStatus.APPROVED;
  }

  isRejected(): boolean {
    return this.status === DeletionRequestStatus.REJECTED;
  }

  isPending(): boolean {
    return this.status === DeletionRequestStatus.PENDING;
  }

  // Factory method
  static create({
    id,
    tenantId,
    requestedBy,
    requestedByRole,
    approvals = new Map(),
    status = DeletionRequestStatus.PENDING,
    createdAt,
  }: {
    id?: string;
    tenantId: string;
    requestedBy: string;
    requestedByRole: UserRole;
    approvals?: Map<UserRole, { userId: string; date: Date }>;
    status?: DeletionRequestStatus;
    createdAt?: Date;
  }): TenantDeletionRequest {
    return new TenantDeletionRequest(
      new UniqueEntityID(id),
      new UniqueEntityID(tenantId),
      new UniqueEntityID(requestedBy),
      requestedByRole,
      approvals,
      status,
      createdAt,
    );
  }

  toJSON(): Record<string, any> {
    return {
      id: this.getId(),
      tenantId: this.getTenantId(),
      requestedBy: this.getRequestedById(),
      requestedByRole: this.getRequestedByRole(),
      approvals: this.getApprovals(),
      status: this.getStatus(),
      createdAt: this.getCreatedAt(),
    };
  }
}
