import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Core Modules
import { CoreModule } from '../core/core.module';

// Repositories
import { PrismaCategoryRepository } from './infrastructure/repositories/prisma-category.repository';
import { PrismaDeliveryLotRepository } from './infrastructure/repositories/prisma-delivery-lot.repository';
import { PrismaProductRepository } from './infrastructure/repositories/prisma-product.repository';
import { PrismaSupplierRepository } from './infrastructure/repositories/prisma-supplier.repository';

// Mappers
import { CategoryMapper } from './infrastructure/mappers/category.mapper';
import { DeliveryLotMapper } from './infrastructure/mappers/delivery-lot.mapper';
import { ProductMapper } from './infrastructure/mappers/product.mapper';
import { SupplierMapper } from './infrastructure/mappers/supplier.mapper';

// import { StockNotificationService } from './application/services/stock-notification.service';
import { ProductService } from './application/services/product.service';
import { CategoryService } from './application/services/category.service';
import { SupplierService } from './application/services/supplier.service';
import { CreateCategoryUseCase } from './application/use-cases/create-category.use-case';
import { CreateDeliveryLotUseCase } from './application/use-cases/create-delivery-lot.use-case';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case';
import { CreateSupplierUseCase } from './application/use-cases/create-supplier.use-case';
import { DeleteCategoryUseCase } from './application/use-cases/delete-category.use-case';
import { DeleteDeliveryLotUseCase } from './application/use-cases/delete-delivery-lot.use-case';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case';
import { DeleteSupplierUseCase } from './application/use-cases/delete-supplier.use-case';
import { GetCategoryUseCase } from './application/use-cases/get-category.use-case';
import { GetDeliveryLotUseCase } from './application/use-cases/get-delivery-lot.use-case';
import { GetProductUseCase } from './application/use-cases/get-product.use-case';
import { GetSupplierUseCase } from './application/use-cases/get-supplier.use-case';
import { UpdateCategoryUseCase } from './application/use-cases/update-category.use-case';
import { UpdateDeliveryLotUseCase } from './application/use-cases/update-delivery-lot.use-case';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case';
import { UpdateSupplierUseCase } from './application/use-cases/update-supplier.use-case';
import { CategoryController } from './infrastructure/controllers/category.controller';
import { DeliveryLotController } from './infrastructure/controllers/delivery-lot.controller';
import { ProductController } from './infrastructure/controllers/product.controller';

import { UpdateProductStockUseCase } from './application/use-cases/update-product-stock.use-case';
import { SupplierController } from './infrastructure/controllers/supplier.controller';

@Module({
  imports: [
    CoreModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRATION', '24h') },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    ProductController,
    CategoryController,
    SupplierController,
    DeliveryLotController,
  ],
  providers: [
    // Mappers
    CategoryMapper,
    DeliveryLotMapper,
    ProductMapper,
    SupplierMapper,

    // Use Cases - Product
    CreateProductUseCase,
    UpdateProductUseCase,
    UpdateProductStockUseCase,
    GetProductUseCase,
    DeleteProductUseCase,

    // Use Cases - Category
    CreateCategoryUseCase,
    UpdateCategoryUseCase,
    GetCategoryUseCase,
    DeleteCategoryUseCase,

    // Use Cases - Supplier
    CreateSupplierUseCase,
    UpdateSupplierUseCase,
    GetSupplierUseCase,
    DeleteSupplierUseCase,

    // Use Cases - Delivery Lot
    CreateDeliveryLotUseCase,
    UpdateDeliveryLotUseCase,
    GetDeliveryLotUseCase,
    DeleteDeliveryLotUseCase,

    // Services
    // StockNotificationService,
    // ProductService,
    // CategoryService,
    // SupplierService,

    // Repositories
    {
      provide: 'IProductRepository',
      useClass: PrismaProductRepository,
    },
    {
      provide: 'ICategoryRepository',
      useClass: PrismaCategoryRepository,
    },
    {
      provide: 'ISupplierRepository',
      useClass: PrismaSupplierRepository,
    },
    {
      provide: 'IDeliveryLotRepository',
      useClass: PrismaDeliveryLotRepository,
    },
  ],
  exports: [
    'IProductRepository',
    'ICategoryRepository',
    'ISupplierRepository',
    'IDeliveryLotRepository',
    // ProductService,
    // CategoryService,
    // SupplierService,
    // StockNotificationService,
  ],
})
export class StockModule {}
