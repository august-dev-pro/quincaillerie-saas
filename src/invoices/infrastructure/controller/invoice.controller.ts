import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiSecurity,
} from '@nestjs/swagger';
import { CreateInvoiceDto } from 'src/invoices/application/dtos/create-invoice.dto';
import { UpdateInvoiceDto } from 'src/invoices/application/dtos/update-invoice.dto';
import { CreateInvoiceUseCase } from 'src/invoices/application/use-cases/create-invoice.use-case';
import { DeleteInvoiceByIdUseCase } from 'src/invoices/application/use-cases/delete-invoice-by-id.use-case';
import { FindAllInvoiceUseCase } from 'src/invoices/application/use-cases/find-all-invoices.use-case';
import { FindInvoiceByIdUseCase } from 'src/invoices/application/use-cases/find-invoice-by-id.use-case';
import { UpdateInvoiceUseCase } from 'src/invoices/application/use-cases/update-invoice.use-case';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';

@ApiTags('Invoices')
@Controller('Invoices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiSecurity('x-api-key')
export class InvoiceController {
  constructor(
    private readonly createInvoiceUseCase: CreateInvoiceUseCase,
    private readonly updateInvoiceUseCase: UpdateInvoiceUseCase,
    private readonly deleteInvoiceUseCase: DeleteInvoiceByIdUseCase,
    private readonly findAllInvoiceUseCase: FindAllInvoiceUseCase,
    private readonly findInvoiceByIdUseCase: FindInvoiceByIdUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Créer une nouvelle facture' })
  @ApiResponse({ status: 201, description: 'Facture créée avec succès.' })
  @ApiResponse({ status: 400, description: 'Données invalides.' })
  async create(@Body() createInvoiceDto: CreateInvoiceDto) {
    return this.createInvoiceUseCase.createInvoice(createInvoiceDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Récupérer toutes les factures avec pagination et filtres',
  })
  @ApiResponse({ status: 200, description: 'invoices retrieved successfully' })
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
    name: 'clientId',
    required: false,
    type: String,
    description: 'clientId ID filter',
  })
  @ApiQuery({
    name: 'minTotal',
    required: false,
    type: String,
    description: 'minTotal filter',
  })
  @ApiQuery({
    name: 'saleId',
    required: false,
    type: String,
    description: 'saleId filter',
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
    @Query('clientId') clientId?: string | null,
    @Query('date') date?: Date | null,
    @Query('minTotal') minTotal?: number | null,
    @Query('saleId') saleId?: string | null,
    @Query('maxTotal') maxTotal?: number | null,
  ) {
    const filters = {
      page,
      limit,
      tenantId,
      clientId,
      date,
      minTotal,
      saleId,
      maxTotal,
    };
    return this.findAllInvoiceUseCase.execute(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une facture par son ID' })
  @ApiResponse({ status: 200, description: 'Détails de la facture.' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée.' })
  async findOne(@Param('id') id: string) {
    return this.findInvoiceByIdUseCase.execute(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mettre à jour une facture' })
  @ApiResponse({ status: 200, description: 'Facture mise à jour avec succès.' })
  @ApiResponse({ status: 404, description: 'Facture non trouvée.' })
  async update(
    @Param('id') id: string,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
  ) {
    return this.updateInvoiceUseCase.execute(id, updateInvoiceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une facture' })
  async remove(@Param('id') id: string) {
    return this.deleteInvoiceUseCase.execute(id);
  }
}
