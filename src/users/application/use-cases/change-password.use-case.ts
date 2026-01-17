import { Inject, Injectable } from '@nestjs/common';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ILogger } from 'src/core/domain/ports/logger.port';
import { IUserRepository } from 'src/users/domain/ports/user.repository.port';
import { ChangePasswordDto } from '../dtos/change-password.dto';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    try {
      await user.changePassword(dto.currentPassword, dto.newPassword);
      await this.userRepository.update(user);
    } catch (error) {
      this.logger.error('ChangePasswordUseCase', error.message);
      throw new UnauthorizedException('Current password is incorrect');
    }
  }
}
