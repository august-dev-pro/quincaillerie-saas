import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Core Modules
import { CoreModule } from '../core/core.module';

// Repositories
import { PrismaSaleRepository } from './infrastructure/repositories/prisma-sale.repository';

// Mappers
import { SaleMapper } from './infrastructure/mappers/sale.mapper';

// Services

// Use Cases
import { CreateSaleUseCase } from './application/use-cases/create-sale.use-case';
import { GetSaleUseCase } from './application/use-cases/get-sale.use-case';
import { UpdateSaleUseCase } from './application/use-cases/update-sale.use-case';
import { DeleteSaleUseCase } from './application/use-cases/delete-sale.use-case';
/*  import { GetSaleUseCase } from './application/use-cases/get-sale.use-case';
 import { UpdateSaleUseCase } from './application/use-cases/update-sale.use-case';
 import { DeleteSaleUseCase } from './application/use-cases/delete-sale.use-case'; */

// Controllers
import { SaleController } from './infrastructure/controllers/sale.controller';
import { StockModule } from 'src/stock/stock.module';
import { InvoiceRepository } from 'src/invoices/infrastructure/repositories/prisma-invoice.repository';
import { CreateInvoiceUseCase } from 'src/invoices/application/use-cases/create-invoice.use-case';
import { InvoiceModule } from 'src/invoices/invoice.module';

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
    StockModule,
    InvoiceModule,
  ],
  controllers: [SaleController],
  providers: [
    // Mappers
    SaleMapper,

    // Use Cases
    CreateSaleUseCase,
    GetSaleUseCase,
    UpdateSaleUseCase,
    DeleteSaleUseCase,
    CreateInvoiceUseCase,

    //externe use cases

    // Services

    // Repositories
    {
      provide: 'ISaleRepository',
      useClass: PrismaSaleRepository,
    },
    {
      provide: 'IInvoiceRepository',
      useClass: InvoiceRepository,
    },
  ],
  exports: ['ISaleRepository'],
})
export class SaleModule {}
