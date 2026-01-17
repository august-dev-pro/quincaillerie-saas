import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { LoginDto } from '../../dtos/login.dto';
import { ILogger } from '../../../../core/domain/ports/logger.port';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(dto: LoginDto): Promise<{ accessToken: string }> {
    try {
      const user = await this.userRepository.findByEmail(dto.email);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      if (!user.isUserActive()) {
        throw new UnauthorizedException('User account is deactivated');
      }

      const isPasswordValid = await user.getPassword().compare(dto.password);

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      user.updateLastLogin();
      await this.userRepository.update(user);

      const payload = {
        sub: user.getId(),
        email: user.getEmail(),
        role: user.getRole(),
        permissions: user.getPermissions(),
        tenantId: user.getTenantId(),
      };

      return {
        accessToken: this.jwtService.sign(payload),
      };
    } catch (error) {
      this.logger.error(
        'LoginUseCase',
        `Login failed for email: ${dto.email}`,
        error.stack,
      );
      throw error;
    }
  }
}
