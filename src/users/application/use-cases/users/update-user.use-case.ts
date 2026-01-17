import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { ITenantRepository } from '../../../domain/ports/tenant.repository.port';
import { UpdateUserDto } from '../../dtos/update-user.dto';
import { User } from '../../../domain/entities/user.entity';
import { ILogger } from '../../../../core/domain/ports/logger.port';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(userId: string, dto: UpdateUserDto): Promise<User> {
    try {
      // Récupérer l'utilisateur existant
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Vérifier les permissions si on change le rôle
      if (dto.role) {
        await this.validateRoleChange(user, dto.role);
      }

      // Vérifier les permissions si on change les permissions
      if (dto.permissions) {
        await this.validatePermissionsChange(user, dto.permissions);
      }

      // Mettre à jour les propriétés de l'utilisateur
      if (dto.firstName) user['firstName'] = dto.firstName;
      if (dto.lastName) user['lastName'] = dto.lastName;
      if (dto.role) user['role'] = dto.role;
      if (dto.permissions) {
        user['permissions'] = new Set(dto.permissions);
      }

      // Sauvegarder et retourner l'utilisateur mis à jour
      const updatedUser = await this.userRepository.update(user);

      this.logger.log(
        'UpdateUserUseCase',
        `User updated successfully with ID: ${userId}`,
      );

      return updatedUser;
    } catch (error) {
      this.logger.error(
        'UpdateUserUseCase',
        `Failed to update user with ID: ${userId}`,
        error.stack,
      );
      throw error;
    }
  }

  private async validateRoleChange(user: User, newRole: string): Promise<void> {
    // Ajouter ici la logique de validation des changements de rôle
    if (user.getRole() === 'SUPER_ADMIN' && newRole !== 'SUPER_ADMIN') {
      throw new ConflictException('Cannot demote SUPER_ADMIN');
    }
  }

  private async validatePermissionsChange(
    user: User,
    newPermissions: string[],
  ): Promise<void> {
    // Ajouter ici la logique de validation des changements de permissions
    if (
      user.getRole() === 'SUPER_ADMIN' &&
      newPermissions.length < user.getPermissions().length
    ) {
      throw new ConflictException('Cannot reduce SUPER_ADMIN permissions');
    }
  }
}
