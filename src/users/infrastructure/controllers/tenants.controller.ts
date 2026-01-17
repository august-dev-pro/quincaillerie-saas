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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBearerAuth,
  ApiHeader,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';

import { CreateTenantUseCase } from '../../application/use-cases/tenants/create-tenant.use-case';
import { JwtAuthGuard } from '../../application/guards/jwt-auth.guard';
import { RolesGuard } from '../../application/guards/roles.guard';
import { Roles } from '../../application/decorators/roles.decorator';
import { UserRole } from '../../domain/enums/role.enum';
import { CreateTenantDto } from 'src/users/application/dtos/create-tenant.dto';
import { GetTenantUsersUseCase } from 'src/users/application/use-cases/tenants/get-tenant-users.use-case';
import { ApiKeyGuard } from 'src/core/infrastructure/guards/api-key.guard';
import { UpdateTenantDto } from 'src/users/application/dtos/update-tenant.dto';
import { DeleteTenantUseCase } from 'src/users/application/use-cases/tenants/delete-tenant-use-case';
import { GetAllTenantsUseCase } from 'src/users/application/use-cases/tenants/get-all-tenants.use-case';
import { GetTenantByIdUseCase } from 'src/users/application/use-cases/tenants/get-tenant-by-id.use-case';
import { UpdateTenantUseCase } from 'src/users/application/use-cases/tenants/update-tenant.use-case';

@ApiTags('Tenants')
@ApiBearerAuth()
@ApiSecurity('x-api-key')
@Controller('tenants')
@UseGuards(ApiKeyGuard, JwtAuthGuard, RolesGuard)
export class TenantsController {
  constructor(
    private readonly createTenantUseCase: CreateTenantUseCase,
    private readonly getTenantUsersUseCase: GetTenantUsersUseCase,
    private readonly getTenantByIdUseCase: GetTenantByIdUseCase,
    private readonly getAllTenantsUseCase: GetAllTenantsUseCase,
    private readonly updateTenantUseCase: UpdateTenantUseCase,
    private readonly deleteTenantUseCase: DeleteTenantUseCase,
  ) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new tenant' })
  @ApiResponse({ status: 201, description: 'Tenant created successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({
    description: 'Forbidden - Requires SUPER_ADMIN role',
  })
  async createTenant(@Body() dto: CreateTenantDto) {
    return this.createTenantUseCase.execute(dto);
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all tenants' })
  @ApiResponse({ status: 200, description: 'List of all tenants' })
  async getAllTenants() {
    return this.getAllTenantsUseCase.execute();
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.TENANT_OWNER)
  @ApiOperation({ summary: 'Get tenant by ID' })
  @ApiResponse({ status: 200, description: 'Tenant details' })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async getTenantById(@Param('id') id: string) {
    return this.getTenantByIdUseCase.execute(id);
  }

  @Put(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_OWNER, UserRole.TENANT_ADMIN)
  @ApiOperation({ summary: 'Update tenant' })
  @ApiResponse({ status: 200, description: 'Tenant updated successfully' })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async updateTenant(
    @Param('id') id: string,
    @Body() dto: UpdateTenantDto,
    @Request() req,
  ) {
    const userId = req.user.id; // Assuming req.user.id contains the userId
    const userRole = req.user.role; // Assuming req.user.role contains the userRole
    return this.updateTenantUseCase.execute(id, dto, userId, userRole);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete tenant' })
  @ApiResponse({ status: 200, description: 'Tenant deleted successfully' })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  async deleteTenant(@Param('id') id: string, @Request() req) {
    const userId = req.user.id; // Assuming req.user.id contains the userId
    const userRole = req.user.role; // Assuming req.user.role contains the userRole
    return this.deleteTenantUseCase.execute(id, userId, userRole);
  }

  @Get(':id/users')
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.TENANT_OWNER)
  @ApiOperation({ summary: 'Get all users for a tenant' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({
    description: 'Forbidden - Requires SUPER_ADMIN or TENANT_ADMIN role',
  })
  async getTenantUsers(@Param('id') id: string) {
    return this.getTenantUsersUseCase.execute(id);
  }

  @Delete(':id/approve')
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.TENANT_OWNER)
  @ApiOperation({ summary: 'Approve tenant deletion' })
  async approveDeletion(@Param('id') id: string, @Request() req) {
    return this.deleteTenantUseCase.execute(id, req.user.id, req.user.role);
  }
}
