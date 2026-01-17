import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CoreModule } from '../core/core.module';
import { PrismaModule } from '../core/infrastructure/prisma/prisma.module';

// Controllers
import { AuthController } from './infrastructure/controllers/auth.controller';
import { UsersController } from './infrastructure/controllers/users.controller';
import { TenantsController } from './infrastructure/controllers/tenants.controller';

// Use Cases
import { LoginUseCase } from './application/use-cases/auth/login.use-case';
import { CreateUserUseCase } from './application/use-cases/users/create-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/users/update-user.use-case';
import { CreateTenantUseCase } from './application/use-cases/tenants/create-tenant.use-case';
import { GetTenantUsersUseCase } from './application/use-cases/tenants/get-tenant-users.use-case';

// Repositories
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository';
import { PrismaTenantRepository } from './infrastructure/repositories/prisma-tenant.repository';

// Guards
import { JwtAuthGuard } from './application/guards/jwt-auth.guard';
import { RolesGuard } from './application/guards/roles.guard';
import { PermissionsGuard } from './application/guards/permissions.guard';

// Strategy
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case';
import { AdminLoginUseCase } from './application/use-cases/auth/admin-login.use-case';
import { DeleteTenantUseCase } from './application/use-cases/tenants/delete-tenant-use-case';
import { GetAllTenantsUseCase } from './application/use-cases/tenants/get-all-tenants.use-case';
import { UpdateTenantUseCase } from './application/use-cases/tenants/update-tenant.use-case';
import { PrismaTenantHistoryRepository } from './infrastructure/repositories/prisma-tenant-history.repository';
import { PrismaTenantDeletionRequestRepository } from './infrastructure/repositories/prisma-tenant-deletion-request.repository';
import { GetTenantByIdUseCase } from './application/use-cases/tenants/get-tenant-by-id.use-case';

import { GetUserByIdUserUseCase } from './application/use-cases/users/get-user-by-id.use-case';
import { GetUsersByTenatIdUserUseCase } from './application/use-cases/users/get-by-tenantId.use-case';
import { GetAllUsersUseCase } from './application/use-cases/users/get-all-users.use-case';
import { GetUserByEmailUserUseCase } from './application/use-cases/users/get-user-by-email.use-case';
import { DeleteUserUseCase } from './application/use-cases/users/delete-user.use-caes';
import { GetUserUseCase } from './application/use-cases/users/get-user.use-case';
import { EmailService } from 'src/shared/services/email.service';

@Module({
  imports: [
    CoreModule,
    PrismaModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRATION', '24h'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, UsersController, TenantsController],
  providers: [
    // Use Cases
    LoginUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    ChangePasswordUseCase,
    CreateTenantUseCase,
    GetTenantUsersUseCase,
    GetAllTenantsUseCase,
    UpdateTenantUseCase,
    DeleteTenantUseCase,
    AdminLoginUseCase,
    GetTenantByIdUseCase,

    GetUserByIdUserUseCase,
    GetUsersByTenatIdUserUseCase,
    GetAllUsersUseCase,
    GetUserByEmailUserUseCase,
    DeleteUserUseCase,

    GetUserUseCase,

    // services
    EmailService,

    // Repositories
    {
      provide: 'IUserRepository',
      useClass: PrismaUserRepository,
    },
    {
      provide: 'ITenantRepository',
      useClass: PrismaTenantRepository,
    },
    {
      provide: 'ITenantHistoryRepository',
      useClass: PrismaTenantHistoryRepository,
    },
    {
      provide: 'ITenantDeletionRequestRepository',
      useClass: PrismaTenantDeletionRequestRepository,
    },

    // Strategy
    JwtStrategy,

    // Guards
    JwtAuthGuard,
    RolesGuard,
    PermissionsGuard,
  ],
  exports: [
    'IUserRepository',
    'ITenantRepository',
    JwtAuthGuard,
    RolesGuard,
    PermissionsGuard,
  ],
})
export class UsersModule {}
