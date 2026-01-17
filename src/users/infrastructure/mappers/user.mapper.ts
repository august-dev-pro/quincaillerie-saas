import { User } from '../../domain/entities/user.entity';
import { UserRole } from '../../domain/enums/role.enum';
import { Permission } from '../../domain/enums/permission.enum';
import { Password } from '../../domain/value-objects/password.value-object';

export class UserMapper {
  static toDomain(raw: any): User {
    return new User(
      raw.id,
      raw.email,
      Password.fromHashed(raw.password),
      raw.firstName,
      raw.lastName,
      raw.role as UserRole,
      Array.isArray(raw.permissions)
        ? raw.permissions
        : Array.from(raw.permissions || []),
      raw.tenantId,
      raw.isActive,
      raw.lastLoginAt,
    );
  }

  static toPersistence(user: User): any {
    return {
      id: user.getId(),
      email: user.getEmail(),
      password: user.getPassword().toString(),
      firstName: user.getFirstName(),
      lastName: user.getLastName(),
      role: user.getRole(),
      permissions: user.getPermissions(),
      tenantId: user.getTenantId(),
      isActive: user.isUserActive(),
      lastLoginAt: user.getLastLoginAt(),
    };
  }
}
