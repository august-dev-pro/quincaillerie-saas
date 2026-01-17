import { UniqueEntityID } from '../../../core/domain/value-objects/id.value-object';
import { EmailAddress } from '../../../core/domain/value-objects/email.value-object';
import { Password } from '../value-objects/password.value-object';
import { UserRole } from '../enums/role.enum';
import { Permission } from '../enums/permission.enum';
import { DomainException } from '../../../core/domain/exceptions/domain.exception';

export class User {
  constructor(
    private readonly id: UniqueEntityID,
    private email: EmailAddress,
    private password: Password,
    private firstName: string,
    private lastName: string,
    private role: UserRole,
    private permissions: Set<Permission>,
    private tenantId?: UniqueEntityID,
    private isActive: boolean = true,
    private lastLoginAt?: Date,
  ) {}

  // Getters
  getId(): string {
    return this.id.toString();
  }

  getEmail(): string {
    return this.email.toString();
  }

  getPassword(): Password {
    return this.password;
  }

  getFirstName(): string {
    return this.firstName;
  }

  getLastName(): string {
    return this.lastName;
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  getRole(): UserRole {
    return this.role;
  }

  getPermissions(): Permission[] {
    return Array.from(this.permissions);
  }

  getTenantId(): string | undefined {
    return this.tenantId?.toString();
  }

  isUserActive(): boolean {
    return this.isActive;
  }

  getLastLoginAt(): Date | undefined {
    return this.lastLoginAt;
  }

  // Business logic
  hasPermission(permission: Permission): boolean {
    return this.permissions.has(permission);
  }

  belongsToTenant(tenantId: string): boolean {
    return this.tenantId?.toString() === tenantId;
  }

  deactivate(): void {
    this.isActive = false;
  }

  activate(): void {
    this.isActive = true;
  }

  updateLastLogin(): void {
    this.lastLoginAt = new Date();
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const isValid = await this.password.compare(currentPassword);
    if (!isValid) {
      throw new DomainException('Current password is incorrect');
    }
    this.password = await Password.createHashed(newPassword);
  }

  addPermission(permission: Permission): void {
    this.permissions.add(permission);
  }

  removePermission(permission: Permission): void {
    this.permissions.delete(permission);
  }

  // Factory method
  static async create({
    id,
    email,
    password,
    firstName,
    lastName,
    role,
    permissions,
    tenantId,
  }: {
    id?: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    permissions: Permission[];
    tenantId?: string;
  }): Promise<User> {
    return new User(
      new UniqueEntityID(id),
      EmailAddress.create(email),
      await Password.createHashed(password),
      firstName,
      lastName,
      role,
      new Set(permissions),
      tenantId ? new UniqueEntityID(tenantId) : undefined,
    );
  }
}
