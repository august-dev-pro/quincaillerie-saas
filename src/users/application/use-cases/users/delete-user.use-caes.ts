import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { ILogger } from '../../../../core/domain/ports/logger.port';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(userId: string): Promise<void> {
    try {
      // Vérifier si l'utilisateur existe
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new NotFoundException(`User with ID: ${userId} not found`);
      }

      this.logger.log(
        'DeleteUserUseCase',
        `User retrieved successfully with ID: ${userId}`,
      );

      await this.userRepository.delete(userId);
      this.logger.log(
        'DeleteUserUseCase',
        `User deleted successfully with ID: ${userId}`,
      );
    } catch (error) {
      this.logger.error(
        'DeleteUserUseCase',
        `Failed to delete user with ID: ${userId}`,
        error.stack,
      );
      throw error;
    }
  }
}
