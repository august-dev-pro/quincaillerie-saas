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
import { CreateCategoryDto } from '../../application/dtos/create-category.dto';
import { UpdateCategoryDto } from '../../application/dtos/update-category.dto';
import { CreateCategoryUseCase } from '../../application/use-cases/create-category.use-case';
import { GetCategoryUseCase } from '../../application/use-cases/get-category.use-case';
import { DeleteCategoryUseCase } from '../../application/use-cases/delete-category.use-case';
import { JwtAuthGuard } from 'src/users/application/guards/jwt-auth.guard';
import { UpdateCategoryUseCase } from 'src/stock/application/use-cases/update-category.use-case';

@ApiTags('Categories')
@Controller('categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiSecurity('x-api-key')
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly getCategoryUseCase: GetCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiResponse({ status: 201, description: 'Category created successfully' })
  async createCategory(
    @Req() req,
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    const userId = req.user.id;
    const tenantId = req.user.tenantId;
    return this.createCategoryUseCase.execute(
      createCategoryDto,
      userId,
      tenantId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Numéro de la page (facultatif)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: "Nombre d'éléments par page (facultatif)",
  })
  @ApiQuery({
    name: 'parentId',
    required: false,
    description: 'ID parent pour filtrer (facultatif)',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filtrer par actif/inactif (facultatif)',
    type: Boolean,
  })
  async getAllCategories(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('parentId') parentId?: string,
    @Query('isActive') isActive?: boolean,
  ) {
    // Valeurs par défaut si non spécifiées
    const pageNum = page || 1;
    const limitNum = limit || 20;
    return this.getCategoryUseCase.executeAll({
      page: pageNum,
      limit: limitNum,
      filters: {
        ...(parentId && { parentId }),
        ...(isActive !== undefined && { isActive }),
      },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get category by ID' })
  async getCategoryById(@Param('id') categoryId: string) {
    return this.getCategoryUseCase.executeById(categoryId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update category details' })
  async updateCategory(
    @Param('id') categoryId: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.updateCategoryUseCase.execute(categoryId, updateCategoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete category' })
  async deleteCategory(@Param('id') categoryId: string) {
    return this.deleteCategoryUseCase.execute(categoryId);
  }
}
