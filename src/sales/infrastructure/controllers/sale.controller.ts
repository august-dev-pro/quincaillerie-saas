import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Query,
  Put,
  Delete,
  Request,
} from '@nestjs/common';
import { CreateSaleUseCase } from '../../application/use-cases/create-sale.use-case';
import { GetSaleUseCase } from '../../application/use-cases/get-sale.use-case';
import { CreateSaleDto } from 'src/sales/application/dtos/create-sale.dto';
import { UpdateSaleDto } from 'src/sales/application/dtos/update-sale.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';
import { UpdateSaleUseCase } from 'src/sales/application/use-cases/update-sale.use-case';
import { DeleteSaleUseCase } from 'src/sales/application/use-cases/delete-sale.use-case';
import { Permissions } from 'src/users/application/decorators/permissions.decorator';
import { Permission } from 'src/users/domain/enums/permission.enum';
import { UserRole } from 'src/users/domain/enums/role.enum';
import { Roles } from 'src/users/application/decorators/roles.decorator';
import { RolesGuard } from 'src/users/application/guards/roles.guard';
import { PermissionsGuard } from 'src/users/application/guards/permissions.guard';

@ApiTags('Sales')
@Controller('sales')
@ApiBearerAuth()
@ApiSecurity('x-api-key')
@UseGuards(JwtAuthGuard)
export class SaleController {
  constructor(
    private readonly createSaleUseCase: CreateSaleUseCase,
    private readonly getSaleUseCase: GetSaleUseCase,
    private readonly updateSaleUseCase: UpdateSaleUseCase,
    private readonly deleteSaleUseCase: DeleteSaleUseCase,
    /*
    private readonly updateSalePaymentUseCase: UpdateSalePaymentUseCase, */
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new sale' })
  @ApiResponse({ status: 201, description: 'Sale created successfully' })
  @ApiResponse({ status: 401, description: 'error for sale created' })
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @Roles(UserRole.TENANT_ADMIN, UserRole.SUPER_ADMIN, UserRole.TENANT_USER)
  @Permissions(Permission.MANAGE_SALES)
  async createSale(
    @Request() req,
    @Body() createSaleDtoDefault: CreateSaleDto,
  ) {
    const { id, tenantId } = req.user;

    const createSaleDto = {
      ...createSaleDtoDefault,
      tenantId: tenantId,
      cashierId: id,
    };

    return await this.createSaleUseCase.execute(createSaleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all sales with optional filters' })
  @ApiResponse({ status: 200, description: 'Sales retrieved successfully' })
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
  @ApiQuery({
    name: 'cashierId',
    required: false,
    type: String,
    description: 'cashierId ID filter',
  })
  @ApiQuery({
    name: 'minTotal',
    required: false,
    type: String,
    description: 'minTotal filter',
  })
  @ApiQuery({
    name: 'maxTotal',
    required: false,
    type: String,
    description: 'maxTotal filter',
  })
  async getAllSales(
    @Query('page') page?: number | null,
    @Query('limit') limit?: number | null,
    @Query('tenantId') tenantId?: string | null,
    @Query('cashierId') cashierId?: string | null,
    @Query('date') date?: Date | null,
    @Query('minTotal') minTotal?: number | null,
    @Query('maxTotal') maxTotal?: number | null,
  ) {
    const filters = {
      page,
      limit,
      tenantId,
      cashierId,
      date,
      minTotal,
      maxTotal,
    };
    return await this.getSaleUseCase.getAll(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sale by ID' })
  async getsaleById(@Param('id') saleId: string) {
    return await this.getSaleUseCase.getById(saleId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update sale details' })
  async updatesale(
    @Param('id') saleId: string,
    @Body() updatesaleDto: UpdateSaleDto,
  ) {
    return this.updateSaleUseCase.execute(saleId, updatesaleDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete sale' })
  async deletesale(@Param('id') saleId: string) {
    return this.deleteSaleUseCase.execute(saleId);
  }
}
/* {
  "tenantId": "d6c2fbfc-76cd-4c22-a1b1-5eeb9aeacee8",
  "cashierId": "aeced102-3aef-4f33-ad0b-bd40d6c29f53",
  "totalAmount": 299.96,
  "paymentMethod": "mobile_payment",
  "paymentStatus": "pending",
  "products": [
    {
      "productId": "56a2eac3-02c1-4f43-a60d-9736b00b6e21",
      "quantity": 2,
      "price": 49.99
    },
    {
      "productId": "e393b3e4-c2ec-4f4d-9899-4c8627ef470e",
      "quantity": 2,
      "price": 99.99
    }
  ],
  "clientId": ""
}
  ///
  {
  "cashierId": "aeced102-3aef-4f33-ad0b-bd40d6c29f53",
  "tenantId": "d6c2fbfc-76cd-4c22-a1b1-5eeb9aeacee8",
  "totalAmount": 449.93,
  "paymentMethod": "Espèces",
  "paymentStatus": "complete",
  "products": [
    {
      "productId": "56a2eac3-02c1-4f43-a60d-9736b00b6e21",
      "quantity": 5,
      "price": 49.99
    },
    {
      "productId": "e393b3e4-c2ec-4f4d-9899-4c8627ef470e",
      "quantity": 2,
      "price": 99.99
    }
  ]
}
} */
