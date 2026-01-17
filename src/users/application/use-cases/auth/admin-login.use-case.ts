import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ILogger } from 'src/core/domain/ports/logger.port';
import { UserRole } from 'src/users/domain/enums/role.enum';
import { IUserRepository } from 'src/users/domain/ports/user.repository.port';
import { LoginDto } from '../../dtos/login.dto';

@Injectable()
export class AdminLoginUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    @Inject('ILogger')
    private readonly logger: ILogger,
  ) {}

  async execute(dto: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (
      !user ||
      ![UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN].includes(user.getRole())
    ) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const getPassword = await user.getPassword();

    const isPasswordValid = await getPassword.compare(dto.password);

    if (!isPasswordValid) {
      this.logger.error(
        'AdminLoginUseCase',
        `Failed admin login attempt for: ${dto.email}`,
      );
      throw new UnauthorizedException('Invalid admin credentials');
    }

    this.logger.log('AdminLoginUseCase', `Admin login success: ${dto.email}`);

    return {
      accessToken: this.jwtService.sign({
        sub: user.getId(),
        email: user.getEmail(),
        role: user.getRole(),
        permissions: user.getPermissions(),
        tenantId: user.getTenantId(),
      }),
    };
  }
}
