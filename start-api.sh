#!/bin/sh
set -e

echo "🔍 Environnement: $NODE_ENV"

# Attendre que la base de données soit prête
echo "⏳ Attente de la base de données PostgreSQL..."
COUNT=0
until pg_isready -h postgres -U $DATABASE_USER -d $DATABASE_NAME || [ $COUNT -eq 30 ]; do
  >&2 echo "PostgreSQL n'est pas disponible - nouvelle tentative dans 2s..."
  COUNT=$((COUNT+1))
  sleep 2
done

if [ $COUNT -eq 30 ]; then
  >&2 echo "❌ La base de données n'est pas disponible après 60 secondes d'attente - arrêt"
  exit 1
fi

echo "✅ Base de données PostgreSQL prête!"

# Installer pg_isready si nécessaire
if ! command -v pg_isready >/dev/null 2>&1; then
  echo "🔧 Installation de postgresql-client pour pg_isready..."
  apk add --no-cache postgresql-client
fi

# Génération du client Prisma avec gestion d'erreur
echo "🔄 Génération du client Prisma..."
MAX_ATTEMPTS=5
ATTEMPT=1

while [ $ATTEMPT -le $MAX_ATTEMPTS ]; do
  echo "Tentative $ATTEMPT sur $MAX_ATTEMPTS de génération du client Prisma..."
  if npx prisma generate; then
    echo "✅ Génération Prisma réussie!"
    break
  else
    if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
      echo "❌ Échec de la génération Prisma après $MAX_ATTEMPTS tentatives!"
      exit 1
    fi
    echo "⚠️ Échec de la génération Prisma, nouvelle tentative dans 5 secondes..."
    ATTEMPT=$((ATTEMPT+1))
    sleep 5
  fi
done

# Migrations selon l'environnement
if [ "$NODE_ENV" = "development" ]; then
  echo "🛠️ Exécution des migrations en mode développement..."
  npx prisma migrate dev --name init_db --create-only || echo "⚠️ Migration dev échouée, mais on continue..."
else
  echo "🚀 Déploiement des migrations en mode production..."
  npx prisma migrate deploy || echo "⚠️ Migration deploy échouée, mais on continue..."
fi

echo "✨ Configuration Prisma terminée!"

# Démarrer l'application
echo "🚀 Démarrage de l'application..."
exec "$@"