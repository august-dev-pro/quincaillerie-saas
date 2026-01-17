import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { LoggerService } from './infrastructure/services/logger.service';
import { ConfigService } from './infrastructure/services/config.service';
import { ResponseInterceptor } from './infrastructure/interceptors/response.interceptor';
import { ApiKeyGuard } from './infrastructure/guards/api-key.guard';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { BusinessRuleExceptionFilter } from './infrastructure/filters/exception.filter';
import { HttpExceptionFilterC } from './infrastructure/filters/http-exception.filter';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    PrismaModule,
  ],
  providers: [
    {
      provide: 'ILogger',
      useClass: LoggerService,
    },
    {
      provide: 'IConfigService',
      useClass: ConfigService,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilterC,
    },
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
    ResponseInterceptor,
  ],
  exports: ['ILogger', 'IConfigService', ResponseInterceptor, PrismaModule],
})
export class CoreModule {}
