# Guide de développement - Quincaillerie SaaS API

Ce document contient les informations nécessaires pour configurer et utiliser l'environnement de développement du projet Quincaillerie SaaS API.

## Prérequis

- [Node.js](https://nodejs.org/en/) (v18+)
- [PNPM](https://pnpm.io/installation) (v7+)
- [Docker](https://docs.docker.com/get-docker/) et [Docker Compose](https://docs.docker.com/compose/install/)
- [Git](https://git-scm.com/downloads)
- [Visual Studio Code](https://code.visualstudio.com/) (recommandé)

## Configuration de l'environnement

1. Clonez le répertoire et accédez au projet :

```bash
git clone <repository-url>
cd quincaillerie-saas-api
```

2. Exécutez le script de configuration pour le développement :

```bash
# Rendre le script exécutable
chmod +x dev-setup.sh

# Exécuter le script
./dev-setup.sh
```

Ce script va :

- Créer un fichier `.env.development` s'il n'existe pas
- Démarrer les conteneurs Docker (PostgreSQL, Redis, pgAdmin, Redis Commander)
- Installer les dépendances du projet
- Générer le client Prisma
- Exécuter les migrations de base de données
- Alimenter la base de données avec des données de test

## Démarrer l'application en mode développement

Pour démarrer l'application en mode développement avec rechargement automatique :

```bash
# Rendre le script exécutable
chmod +x start-dev.sh

# Exécuter le script
./start-dev.sh
```

## Services disponibles en développement

- **API NestJS** : http://localhost:3000/api/v1
- **Documentation Swagger** : http://localhost:3000/api/docs
- **pgAdmin** : http://localhost:5050
  - Email : admin@quincaillerie.com
  - Mot de passe : admin
- **Redis Commander** : http://localhost:8081

## Structure des modules

Pour ajouter un nouveau module, suivez cette structure en respectant l'architecture Clean Architecture :

```
src/module-name/
  ├── domain/
  │   ├── entities/           # Modèles de domaine
  │   ├── value-objects/      # Objets valeur
  │   └── ports/              # Interfaces/ports
  ├── application/
  │   ├── dtos/               # Objets de transfert de données
  │   └── use-cases/          # Cas d'utilisation
  └── infrastructure/
      ├── controllers/        # Contrôleurs REST
      └── repositories/       # Implémentations des repos
```

## Tests

- Tests unitaires :

```bash
pnpm run test
```

- Tests e2e :

```bash
pnpm run test:e2e
```

- Couverture des tests :

```bash
pnpm run test:cov
```

## Conventions de code

- Le projet utilise ESLint et Prettier pour la qualité et le formatage du code
- Suivez les standards de nommage et de structure établis dans le projet
- Utilisez les extensions VS Code recommandées (elles seront suggérées automatiquement)

## Base de données

Pour réinitialiser la base de données en développement :

```bash
# Réinitialiser et exécuter les migrations
npx prisma migrate reset

# Créer une nouvelle migration après modification du schéma
npx prisma migrate dev --name nom_de_la_migration
```

## Workflow Git recommandé

1. Créez une branche pour chaque fonctionnalité ou correctif :

```bash
git checkout -b feature/nom-de-la-fonctionnalite
```

2. Effectuez des commits réguliers avec des messages descriptifs :

```bash
git commit -m "feat: ajout de la fonctionnalité X"
```

3. Poussez votre branche et créez une Pull Request pour la revue de code

## Support et contribution

Pour toute question sur le développement, consultez la documentation ou contactez l'équipe de développement.
