````markdown
# Quincaillerie SaaS API

API de gestion multi-tenant pour les quincailleries utilisant NestJS et Clean Architecture.

## Architecture

- Clean Architecture avec séparation en couches :

  - Domain
  - Application
  - Infrastructure
  - Interfaces

- Modules :
  - Core
  - Users (Authentication/Authorization)
  - Products (À implémenter)
  - Sales (À implémenter)
  - Purchases (À implémenter)
  - Analytics (À implémenter)

## Prérequis

- Node.js >= 18
- PNPM
- Docker & Docker Compose

## Installation

```bash
# Installation des dépendances
pnpm install

# Configuration
cp .env.example .env
# Configurer les variables d'environnement

# Démarrer les services
docker compose up -d

# Migrations Prisma
npx prisma generate
npx prisma migrate dev
```
````

## Démarrage

```bash
# Development
pnpm run start:dev

# Production
pnpm run start:prod
```

L'API est accessible sur http://localhost:3000/api/v1
Documentation Swagger sur http://localhost:3000/api/docs

## Développement des modules restants

### Products Module

```typescript
// Structure recommandée
src/products/
  ├── domain/
  │   ├── entities/
  │   ├── value-objects/
  │   └── ports/
  ├── application/
  │   ├── dtos/
  │   └── use-cases/
  └── infrastructure/
      ├── controllers/
      └── repositories/
```

### Sales Module

```typescript
src/sales/
  ├── domain/
  │   ├── entities/
  │   └── ports/
  ├── application/
  │   ├── dtos/
  │   └── use-cases/
  └── infrastructure/
      ├── controllers/
      └── repositories/
```

### Purchases Module

```typescript
src/purchases/
  ├── domain/
  │   ├── entities/
  │   └── ports/
  ├── application/
  │   ├── dtos/
  │   └── use-cases/
  └── infrastructure/
      ├── controllers/
      └── repositories/
```

### Analytics Module

```typescript
src/analytics/
  ├── domain/
  │   ├── entities/
  │   └── ports/
  ├── application/
  │   ├── dtos/
  │   └── use-cases/
  └── infrastructure/
      ├── controllers/
      └── repositories/
```

## Tests

```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Coverage
pnpm run test:cov
```

## Contribution

1. Créer une nouvelle branche
2. Implémenter les changements en suivant la Clean Architecture
3. Ajouter des tests
4. Créer une Pull Request

## License

MIT

```

```
