import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as compression from 'compression';
import { ConfigService } from '@nestjs/config';
import { CustomBadRequestException } from './core/domain/exceptions/custom-bad-request';
import { HttpExceptionFilterC } from './core/infrastructure/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Sécurité et optimisation
  app.use(helmet());
  app.use(compression());
  app.enableCors({
    origin: configService.get('CORS_ORIGIN', '*'),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  /* // Validation globale avec exceptionFactory
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      // whitelist: true,
      forbidNonWhitelisted: true,
      validateCustomDecorators: true,
      exceptionFactory: (errors) => {
        // Log des erreurs complètes pour débogage
        console.error('Validation errors:', errors);

        // Formatage des erreurs
        const formattedErrors = errors.map((err) => ({
          field: err.property,
          message: err.constraints
            ? Object.values(err.constraints)[0] // Premier message d'erreur
            : 'Invalid value',
          value: err.value,
        }));
        console.log('error details stringify', JSON.stringify(formattedErrors));

        // Retourne une exception personnalisée
        return new CustomBadRequestException(formattedErrors);
      },
    }),
  ); */

  app.useGlobalFilters(new HttpExceptionFilterC());

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      validateCustomDecorators: true,
      exceptionFactory: (errors) => {
        // Log des erreurs complètes pour débogage
        console.error('Validation errors:', errors);

        // Formatage des erreurs
        const formattedErrors = errors.map((err) => ({
          field: err.property,
          message: err.constraints
            ? Object.values(err.constraints)[0] // Premier message d'erreur
            : 'Invalid value',
          value: err.value,
        }));
        console.log('error details stringify', JSON.stringify(formattedErrors));

        // Retourne une exception personnalisée
        return new CustomBadRequestException(formattedErrors);
      },
    }),
  );

  // Préfixe global pour l'API
  app.setGlobalPrefix('api/v1');

  // Configuration Swagger
  const config = new DocumentBuilder()
    .setTitle('Quincaillerie SaaS API')
    .setDescription(
      'API documentation pour la gestion de quincaillerie en SaaS',
    )
    .setVersion('1.0')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-api-key',
        in: 'header',
        description: "API Key pour l'authentification",
      },
      'x-api-key',
    )
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Variables d'environnement
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  console.log(`Application is running on: ${await app.getUrl()}`);
  console.log(
    `Swagger documentation available at: ${await app.getUrl()}/api/docs`,
  );
}

bootstrap();
