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
import { CreateProductDto } from '../../application/dtos/create-product.dto';
import { UpdateProductDto } from '../../application/dtos/update-product.dto';
import { UpdateProductStockDto } from '../../application/dtos/update-product-stock.dto';
import { CreateProductUseCase } from 'src/stock/application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from 'src/stock/application/use-cases/delete-product.use-case';
import { GetProductUseCase } from 'src/stock/application/use-cases/get-product.use-case';
import { UpdateProductUseCase } from 'src/stock/application/use-cases/update-product.use-case';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';
import { UpdateProductStockUseCase } from 'src/stock/application/use-cases/update-product-stock.use-case';

@ApiTags('Products')
@Controller('products')
@ApiSecurity('x-api-key')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly updateProductStockUseCase: UpdateProductStockUseCase,
    private readonly getProductUseCase: GetProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  async createProduct(@Req() req, @Body() createProductDto: CreateProductDto) {
    const userId = req.user.id;
    const tenantId = req.user.tenantId;
    return this.createProductUseCase.execute(
      createProductDto,
      userId,
      tenantId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Numéro de la page (facultatif, par défaut: 1)',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: "Nombre d'éléments par page (facultatif, par défaut: 10)",
    type: Number,
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'ID de la catégorie pour filtrer les produits (facultatif)',
    type: String,
  })
  async getAllProducts(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('categoryId') categoryId?: string,
  ) {
    const pageNum = page || 1; // Valeur par défaut : 1
    const limitNum = limit || 10; // Valeur par défaut : 10

    return this.getProductUseCase.executeAll({
      page: pageNum,
      limit: limitNum,
      filters: {
        ...(categoryId && { categoryId }), // Ajout du filtre uniquement si `categoryId` est défini
      },
    });
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock products' })
  async getLowStockProducts() {
    return this.getProductUseCase.executeLowStock();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  async getProductById(@Param('id') productId: string) {
    return this.getProductUseCase.executeById(productId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update product details' })
  async updateProduct(
    @Param('id') productId: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.updateProductUseCase.execute(productId, updateProductDto);
  }

  @Put(':id/stock')
  @ApiOperation({ summary: 'Update product stock' })
  async updateProductStock(
    @Param('id') productId: string,
    @Body() updateStockDto: UpdateProductStockDto,
  ) {
    return this.updateProductStockUseCase.execute(productId, updateStockDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete product' })
  async deleteProduct(@Param('id') productId: string) {
    return this.deleteProductUseCase.execute(productId);
  }
}
