import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  UnauthorizedException,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateUserDto } from '../../application/dtos/create-user.dto';
import { JwtAuthGuard } from '../../application/guards/jwt-auth.guard';
import { RolesGuard } from '../../application/guards/roles.guard';
import { PermissionsGuard } from '../../application/guards/permissions.guard';
import { Roles } from '../../application/decorators/roles.decorator';
import { Permissions } from '../../application/decorators/permissions.decorator';
import { UserRole } from '../../domain/enums/role.enum';
import { Permission } from '../../domain/enums/permission.enum';
import { ChangePasswordDto } from 'src/users/application/dtos/change-password.dto';
import { UpdateUserDto } from 'src/users/application/dtos/update-user.dto';
import { ChangePasswordUseCase } from 'src/users/application/use-cases/change-password.use-case';
import { CreateUserUseCase } from 'src/users/application/use-cases/users/create-user.use-case';
import { UpdateUserUseCase } from 'src/users/application/use-cases/users/update-user.use-case';
import { GetUserByIdUserUseCase } from 'src/users/application/use-cases/users/get-user-by-id.use-case';
import { GetUsersByTenatIdUserUseCase } from 'src/users/application/use-cases/users/get-by-tenantId.use-case';
import { GetAllUsersUseCase } from 'src/users/application/use-cases/users/get-all-users.use-case';
import { GetUserByEmailUserUseCase } from 'src/users/application/use-cases/users/get-user-by-email.use-case';
import { DeleteUserUseCase } from 'src/users/application/use-cases/users/delete-user.use-caes';
import { GetUserUseCase } from 'src/users/application/use-cases/users/get-user.use-case';

@ApiTags('Users')
@Controller('users')
@ApiBearerAuth()
@ApiSecurity('x-api-key')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUserUseCase,
    private readonly getUserByEmailUseCase: GetUserByEmailUserUseCase,
    private readonly GetUsersByTenatIdUserUseCase: GetUsersByTenatIdUserUseCase,
    private readonly getAllUsersUseCase: GetAllUsersUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  @Post()
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async createUser(@Body() dto: CreateUserDto) {
    const result = await this.createUserUseCase.execute(dto);
    const permission = result.getPermissions();
    const response = {
      ...result,
      permission,
    };
    return response;
  }

  @Get(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'get user details' })
  @ApiResponse({ status: 200, description: 'User geted successfully' })
  async getUserById(@Param('id') id: string) {
    return this.getUserByIdUseCase.execute(id);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'get all user details' })
  @ApiResponse({ status: 200, description: 'Users geted successfully' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of results per page',
  })
  @ApiQuery({
    name: 'tenantId',
    required: false,
    type: String,
    description: 'Tenant ID filter',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    type: Date,
    description: 'date filter',
  })
  async getAllUsers(
    @Query('page') page?: number | null,
    @Query('limit') limit?: number | null,
    @Query('tenantId') tenantId?: string | null,
    @Query('date') date?: Date | null,
  ) {
    const filters = {
      page,
      limit,
      tenantId,
      date,
    };
    return this.getAllUsersUseCase.execute(filters);
  }

  @Get('by-tenantId/:tenantId')
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'get users by tenant ID' })
  @ApiResponse({ status: 200, description: 'Users geted successfully' })
  async getUsersByTenatId(@Param('tenantId') tenantId: string) {
    return this.GetUsersByTenatIdUserUseCase.execute(tenantId);
  }

  @Get('by-email/:email')
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'get user by email' })
  @ApiResponse({ status: 200, description: `User geted successfully` })
  async getUsersByEmail(@Param('email') email: string) {
    return this.getUserByEmailUseCase.execute(email);
  }

  @Put(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_OWNER, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'Update user details' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.updateUserUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'delete user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  async deleteUser(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }

  @Get(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.TENANT_OWNER, UserRole.SUPER_ADMIN)
  @Permissions(Permission.MANAGE_USERS)
  @ApiOperation({ summary: 'get User ' })
  @ApiResponse({ status: 200, description: 'Get user info details ' })
  async geteUser(@Param('id') id: string) {
    return this.getUserUseCase.execute(id);
  }

  @Put(':id/change-password')
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  async changePassword(
    @Param('id') id: string,
    @Body() dto: ChangePasswordDto,
    @Request() req,
  ) {
    if (req.user.id !== id && req.user.role !== UserRole.SUPER_ADMIN) {
      throw new UnauthorizedException('Cannot change password for other users');
    }
    return this.changePasswordUseCase.execute(id, dto);
  }
}
