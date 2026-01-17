import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { User } from '../../../domain/entities/user.entity';
import { ILogger } from '../../../../core/domain/ports/logger.port';

@Injectable()
export class GetUserByIdUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(userId: string): Promise<User> {
    try {
      // Récupérer l'utilisateur existant
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      this.logger.log(
        'GetUserUseCase',
        `User geted successfully with ID: ${userId}`,
      );

      return user;
    } catch (error) {
      this.logger.error(
        'GetUserUseCase',
        `Failed to get user with ID: ${userId}`,
        error.stack,
      );
      throw error;
    }
  }
}
