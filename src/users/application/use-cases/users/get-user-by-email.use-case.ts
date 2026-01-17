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
export class GetUserByEmailUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(email: string): Promise<User> {
    try {
      // Récupérer l'utilisateur existant
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      this.logger.log(
        'GetUserByEmailUseCase',
        `User geted successfully with Email: ${email}`,
      );

      return user;
    } catch (error) {
      this.logger.error(
        'GetUserByEmailUseCase',
        `Failed to get user with Email: ${email}`,
        error.stack,
      );
      throw error;
    }
  }
}
