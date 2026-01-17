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
export class GetUsersByTenatIdUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(tenantId: string): Promise<User[]> {
    try {
      // Récupérer l'utilisateur existant
      const user = await this.userRepository.findByTenantId(tenantId);
      console.log('user is: ', user);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      this.logger.log(
        'GetUsersByTenatIdUseCase',
        `Users geted successfully with ID: ${tenantId}`,
      );

      return user;
    } catch (error) {
      this.logger.error(
        'GetUsersByTenatIdUseCase',
        `Failed to get users with tenantId: ${tenantId}`,
        error.stack,
      );
      throw error;
    }
  }
}
