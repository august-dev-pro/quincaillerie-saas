# Core Module

## Description

Le Core Module est le module central de l'application qui fournit des fonctionnalités partagées et des utilitaires communs à tous les autres modules.

## Architecture

Le module suit les principes de la Clean Architecture :

- **Domain** : Contient les interfaces, value objects et exceptions métier
- **Application** : Contient les DTOs et interfaces d'application
- **Infrastructure** : Contient les implémentations concrètes des services

## Composants principaux

### Value Objects

- `UniqueEntityID` : Gestion des identifiants uniques
- `EmailAddress` : Validation et manipulation des adresses email

### Services

- `LoggerService` : Service de logging unifié
- `ConfigService` : Gestion de la configuration de l'application

### Interceptors & Filters

- `ResponseInterceptor` : Uniformise le format des réponses API
- `GlobalExceptionFilter` : Gestion centralisée des erreurs

### Guards

- `ApiKeyGuard` : Protection des routes par API Key

## Installation

```bash
npm install @nestjs/config
```

## Configuration

Les variables d'environnement requises :

```
NODE_ENV=production
API_KEY=your-api-key
...
```

## Utilisation

### Import du module

```typescript
import { CoreModule } from './core/core.module';

@Module({
  imports: [CoreModule],
})
export class AppModule {}
```

### Injection des services

```typescript
constructor(
  @Inject('ILogger') private readonly logger: ILogger,
  @Inject('IConfigService') private readonly config: IConfigService,
) {}
```

### Protection des routes avec API Key

```typescript
@UseGuards(ApiKeyGuard)
@Controller('api')
export class MyController {}
```

## Tests

Lancer les tests unitaires :

```bash
npm run test core
```

Lancer les tests d'intégration :

```bash
npm run test:e2e core
```
