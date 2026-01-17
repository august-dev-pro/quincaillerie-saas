import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ILogger } from 'src/core/domain/ports/logger.port';
import { User } from 'src/users/domain/entities/user.entity';
import { IUserRepository } from 'src/users/domain/ports/user.repository.port';

@Injectable()
export class GetAllUsersUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(filters: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    date?: Date | null;
  }): Promise<User[]> {
    const users = await this.userRepository.findAll(filters);

    if (users.length === 0) {
      throw new NotFoundException('No users found');
    }

    this.logger.log('GetAllUsersUseCase', 'Users retrieved successfully');
    return users;
  }
}
