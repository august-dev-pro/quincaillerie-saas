import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IUserRepository } from '../../domain/ports/user.repository.port';
import { ILogger } from '../../../core/domain/ports/logger.port';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @Inject('IUserRepository')
    private userRepository: IUserRepository,
    @Inject('ILogger')
    private logger: ILogger,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    try {
      const user = await this.userRepository.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.isUserActive()) {
        throw new UnauthorizedException('User account is deactivated');
      }

      return {
        id: user.getId(),
        email: user.getEmail(),
        role: user.getRole(),
        permissions: user.getPermissions(),
        tenantId: user.getTenantId(),
      };
    } catch (error) {
      this.logger.error(
        'JwtStrategy',
        `Failed to validate token for user ID: ${payload.sub}`,
        error.stack,
      );
      throw error;
    }
  }
}
