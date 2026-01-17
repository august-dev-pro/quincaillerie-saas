import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Public } from 'src/users/application/decorators/public.decorator';
import { CreateSuperAdminDto } from 'src/users/application/dtos/create-super-admin.dto';
// import { CreateUserDto } from 'src/users/application/dtos/create-user.dto';

import { LoginDto } from 'src/users/application/dtos/login.dto';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';
import { AdminLoginUseCase } from 'src/users/application/use-cases/auth/admin-login.use-case';
import { LoginUseCase } from 'src/users/application/use-cases/auth/login.use-case';
import { CreateUserUseCase } from 'src/users/application/use-cases/users/create-user.use-case';
import { User } from 'src/users/domain/entities/user.entity';
import { Permission } from 'src/users/domain/enums/permission.enum';
import { UserRole } from 'src/users/domain/enums/role.enum';

@ApiTags('Authentication')
@ApiBearerAuth()
@ApiSecurity('x-api-key')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly adminLoginUseCase: AdminLoginUseCase,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }

  @Post('super-admin')
  @Public()
  @ApiOperation({ summary: 'Create super admin' })
  @ApiResponse({ status: 201, description: 'Super admin created' })
  async createSuperAdmin(@Body() dto: CreateSuperAdminDto) {
    const createUserDto = {
      ...dto,
      role: UserRole.SUPER_ADMIN,
      permissions: Object.values(Permission),
    };

    return this.createUserUseCase.execute(createUserDto);
  }

  @Public()
  @Post('admin/login')
  @ApiOperation({ summary: 'Admin login' })
  async adminLogin(@Body() dto: LoginDto) {
    return this.adminLoginUseCase.execute(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'Authenticated user retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAuthenticatedUser(@Request() req): Promise<User> {
    return req.user; // L'utilisateur est injecté via le Guard
  }
}
