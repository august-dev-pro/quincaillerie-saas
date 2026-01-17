import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Put,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateSupplierDto } from 'src/stock/application/dtos/create-supplier.dto';
import { UpdateSupplierDto } from 'src/stock/application/dtos/update-supplier.dto';
import { CreateSupplierUseCase } from 'src/stock/application/use-cases/create-supplier.use-case';
import { DeleteSupplierUseCase } from 'src/stock/application/use-cases/delete-supplier.use-case';
import { GetSupplierUseCase } from 'src/stock/application/use-cases/get-supplier.use-case';
import { UpdateSupplierUseCase } from 'src/stock/application/use-cases/update-supplier.use-case';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';

@ApiTags('Suppliers')
@Controller('suppliers')
@ApiSecurity('x-api-key')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class SupplierController {
  constructor(
    private readonly createSupplierUseCase: CreateSupplierUseCase,
    private readonly updateSupplierUseCase: UpdateSupplierUseCase,
    private readonly getSupplierUseCase: GetSupplierUseCase,
    private readonly deleteSupplierUseCase: DeleteSupplierUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new supplier' })
  @ApiResponse({ status: 201, description: 'Supplier created successfully' })
  async createSupplier(
    @Req() req,
    @Body() createSupplierDto: CreateSupplierDto,
  ) {
    const userId = req.user.id;
    const tenantId = req.user.tenantId;
    return this.createSupplierUseCase.execute(
      createSupplierDto,
      userId,
      tenantId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all suppliers' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Numéro de la page (facultatif)',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: "Nombre d'éléments par page (facultatif)",
    type: Number,
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filtrer par actif/inactif (facultatif)',
    type: Boolean,
  })
  async getAllSuppliers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isActive') isActive?: boolean,
  ) {
    const pageNum = page || 1;
    const limitNum = limit || 20;

    return this.getSupplierUseCase.executeAll({
      page: pageNum,
      limit: limitNum,
      filters: {
        ...(isActive !== undefined && { isActive }),
      },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get supplier by ID' })
  async getSupplierById(@Param('id') supplierId: string) {
    return this.getSupplierUseCase.executeById(supplierId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update supplier details' })
  async updateSupplier(
    @Param('id') supplierId: string,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ) {
    return this.updateSupplierUseCase.execute(supplierId, updateSupplierDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete supplier' })
  async deleteSupplier(@Param('id') supplierId: string) {
    return this.deleteSupplierUseCase.execute(supplierId);
  }
}
