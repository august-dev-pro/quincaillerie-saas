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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateDeliveryLotDto } from '../../application/dtos/create-delivery-lot.dto';
import { UpdateDeliveryLotDto } from '../../application/dtos/update-delivery-lot.dto';
import { CreateDeliveryLotUseCase } from '../../application/use-cases/create-delivery-lot.use-case';
import { UpdateDeliveryLotUseCase } from '../../application/use-cases/update-delivery-lot.use-case';
import { GetDeliveryLotUseCase } from '../../application/use-cases/get-delivery-lot.use-case';
import { DeleteDeliveryLotUseCase } from '../../application/use-cases/delete-delivery-lot.use-case';
import { DeliveryStatus } from '../../domain/entities/delivery-lot.entity';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';

@ApiTags('Delivery Lots')
@Controller('delivery-lots')
@UseGuards(JwtAuthGuard)
@ApiSecurity('x-api-key')
@ApiBearerAuth()
export class DeliveryLotController {
  constructor(
    private readonly createDeliveryLotUseCase: CreateDeliveryLotUseCase,
    private readonly updateDeliveryLotUseCase: UpdateDeliveryLotUseCase,
    private readonly getDeliveryLotUseCase: GetDeliveryLotUseCase,
    private readonly deleteDeliveryLotUseCase: DeleteDeliveryLotUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new delivery lot' })
  @ApiResponse({
    status: 201,
    description: 'Delivery lot created successfully',
  })
  async createDeliveryLot(
    @Body() createDeliveryLotDto: CreateDeliveryLotDto,
  ): Promise<any> {
    return this.createDeliveryLotUseCase.execute(createDeliveryLotDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all delivery lots' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'productId', required: false, type: String })
  @ApiQuery({ name: 'supplierId', required: false, type: String })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    enum: DeliveryStatus,
  })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  async getAllDeliveryLots(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('productId') productId?: string,
    @Query('supplierId') supplierId?: string,
    @Query('status') status?: DeliveryStatus,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<any> {
    // Assurez-vous de définir des valeurs par défaut valides pour page et limit
    const validPage = page && page > 0 ? page : 1; // Par défaut 1 si page est indéfini ou invalide
    const validLimit = limit && limit > 0 ? limit : 20; // Par défaut 20 si limit est indéfini ou invalide

    return this.getDeliveryLotUseCase.executeAll({
      page: validPage,
      limit: validLimit,
      filters: {
        productId,
        supplierId,
        status,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
      },
    });
  }

  @Get('due')
  @ApiOperation({ summary: 'Get due delivery lots' })
  async getDueDeliveryLots(): Promise<any> {
    return this.getDeliveryLotUseCase.executeDueLots();
  }

  @Get('late')
  @ApiOperation({ summary: 'Get late delivery lots' })
  async getLateDeliveryLots(): Promise<any> {
    return this.getDeliveryLotUseCase.executeLateLots();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get delivery lot by ID' })
  async getDeliveryLotById(@Param('id') deliveryLotId: string): Promise<any> {
    return this.getDeliveryLotUseCase.executeById(deliveryLotId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update delivery lot details' })
  async updateDeliveryLot(
    @Param('id') deliveryLotId: string,
    @Body() updateDeliveryLotDto: UpdateDeliveryLotDto,
  ): Promise<any> {
    return this.updateDeliveryLotUseCase.execute(
      deliveryLotId,
      updateDeliveryLotDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete delivery lot' })
  async deleteDeliveryLot(@Param('id') deliveryLotId: string): Promise<any> {
    return this.deleteDeliveryLotUseCase.execute(deliveryLotId);
  }
}
