#!/bin/bash
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Make sure you're in the project root.${NC}"
    exit 1
fi

# Check if .env.development exists, create from example if not
if [ ! -f ".env.development" ]; then
    echo -e "${YELLOW}Creating .env.development from example...${NC}"
    cp .env.example .env.development
    echo -e "${GREEN}.env.development created. Please review and adjust settings if needed.${NC}"
else
    echo -e "${GREEN}.env.development already exists.${NC}"
fi

# Check for docker and docker-compose
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}pnpm is not installed. Installing pnpm...${NC}"
    npm install -g pnpm
    echo -e "${GREEN}pnpm installed.${NC}"
else
    echo -e "${GREEN}pnpm already installed.${NC}"
fi

# Start development environment
echo -e "${YELLOW}Starting development environment...${NC}"
docker-compose -f docker-compose.development.yml down || true
docker-compose -f docker-compose.development.yml up -d

# Wait for services to be ready
echo -e "${YELLOW}Waiting for services to be ready...${NC}"
sleep 5

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
pnpm install

# Generate Prisma client
echo -e "${YELLOW}Generating Prisma client...${NC}"
npx prisma generate

# Run Prisma migrations
echo -e "${YELLOW}Running database migrations...${NC}"
npx prisma migrate dev

# Seed database if needed
echo -e "${YELLOW}Seeding database...${NC}"
npx prisma db seed

echo -e "${GREEN}Development environment is ready!${NC}"
echo -e "You can now start the application with: ${YELLOW}pnpm run start:dev${NC}"
echo -e "Access the API at: ${YELLOW}http://localhost:3000/api/v1${NC}"
echo -e "Access Swagger docs at: ${YELLOW}http://localhost:3000/api/docs${NC}"
echo -e "Access pgAdmin at: ${YELLOW}http://localhost:5050${NC}"
echo -e "Access Redis Commander at: ${YELLOW}http://localhost:8081${NC}"