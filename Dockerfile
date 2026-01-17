# Build stage
FROM node:18-alpine AS builder

# Ajout des dépendances nécessaires
RUN apk add --no-cache make gcc g++ python3 && \
    npm rebuild bcrypt --build-from-source && \
    apk del make gcc g++ python3

# Installation de pnpm via npm (méthode plus fiable)
RUN npm install -g pnpm

WORKDIR /app

# Copie des fichiers de dépendances
COPY package.json pnpm-lock.yaml ./

# Installation des dépendances
RUN pnpm install --frozen-lockfile

# Copie du reste des fichiers
COPY . .

# Build de l'application
RUN pnpm build

# Génération des fichiers Prisma
RUN pnpm prisma generate

# Production stage
FROM node:18-alpine AS production

# Installation de pnpm et client PostgreSQL
RUN npm install -g pnpm && \
    apk add --no-cache postgresql-client

WORKDIR /app

# Copie du script de démarrage
COPY start-api.sh /app/start-api.sh
RUN chmod +x /app/start-api.sh

# Copie des fichiers nécessaires depuis le builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma

# Variables d'environnement
ENV NODE_ENV=production

# Exposition du port
EXPOSE 3000

# Utiliser le script de démarrage
ENTRYPOINT ["/app/start-api.sh"]
CMD ["pnpm", "start:prod"]
# Development stage
FROM node:18-alpine AS development

# Ajout des dépendances nécessaires
RUN apk add --no-cache python3 build-base git postgresql-client

# Installation de pnpm
RUN npm config set fetch-timeout 600000 && \
    npm install -g pnpm

WORKDIR /app

# Copie du script de démarrage
COPY start-api.sh /app/start-api.sh
RUN chmod +x /app/start-api.sh

# Copie des fichiers de dépendances
COPY package.json pnpm-lock.yaml ./

# Installation des dépendances de développement
RUN pnpm install

# Variables d'environnement
ENV NODE_ENV=development

# Exposition du port
EXPOSE 3000

# Utiliser le script de démarrage
ENTRYPOINT ["/app/start-api.sh"]
CMD ["pnpm", "start:dev"]