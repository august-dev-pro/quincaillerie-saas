import {
  Injectable,
  ConflictException,
  Inject,
  NotFoundException,
} from '@nestjs/common';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { ITenantRepository } from '../../../domain/ports/tenant.repository.port';
import { CreateUserDto } from '../../dtos/create-user.dto';
import { User } from '../../../domain/entities/user.entity';
import { ILogger } from '../../../../core/domain/ports/logger.port';
import { Permission } from 'src/users/domain/enums/permission.enum';

@Injectable()
export class GetUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,

    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(id: string): Promise<User> {
    try {
      // on recupere le user selon son id
      const existingUser = await this.userRepository.findById(id);

      if (!existingUser) {
        throw new NotFoundException('User not found sorry');
      }

      return existingUser;
    } catch (error) {
      this.logger.error(
        'GetUserUseCase',
        `Failed to create user with id: ${id}`,
        error.stack,
      );
      throw error;
    }
  }
}
