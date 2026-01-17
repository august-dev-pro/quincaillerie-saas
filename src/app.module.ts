// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoreModule } from './core/core.module';
import { UsersModule } from './users/users.module';
import { validationSchema } from './config/validation.schema';
import { ThrottlerBehindProxyGuard } from './core/infrastructure/guards/throttler-behind-proxy.guard';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { StockModule } from './stock/stock.module';
import { SaleModule } from './sales/sale.module';
import { InvoiceModule } from './invoices/invoice.module';
import { ImportModule } from './data-import/import.module';
import { ResponseInterceptorC } from './core/infrastructure/interceptors/response.custom-interceptor';
import { HttpExceptionFilterC } from './core/infrastructure/filters/http-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'development' ? '.env.development' : '.env',
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 10,
      },
    ]),
    CoreModule,
    UsersModule,
    StockModule,
    SaleModule,
    InvoiceModule,
    ImportModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    /*  {
      provide: APP_GUARD,
      useClass: ThrottlerBehindProxyGuard,
    }, */
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptorC,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilterC, // Gestion des erreurs
    },
  ],
})
export class AppModule {}
