#!/bin/bash
set -e

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
APP_NAME="quincaillerie-api"
BACKUP_DIR="./backups"
COMPOSE_FILE="docker-compose.production.yml"
ENV_FILE=".env.production"
LOG_FILE="./logs/deploy_${TIMESTAMP}.log"
HEALTH_CHECK_URL="http://localhost:3000/api/health"
HEALTH_CHECK_RETRIES=5
HEALTH_CHECK_DELAY=5

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Create logs directory
mkdir -p ./logs

# Function to log messages
log() {
    local message="[$(date +"%Y-%m-%d %H:%M:%S")] $1"
    echo -e "$message" | tee -a "$LOG_FILE"
}

# Function for colored logging
log_info() {
    log "${BLUE}INFO:${NC} $1"
}

log_success() {
    log "${GREEN}SUCCESS:${NC} $1"
}

log_warning() {
    log "${YELLOW}WARNING:${NC} $1"
}

log_error() {
    log "${RED}ERROR:${NC} $1"
}

# Function to handle errors
handle_error() {
    log_error "An error occurred on line $1"
    docker-compose -f "$COMPOSE_FILE" logs api --tail 50 >> "$LOG_FILE" 2>&1 || true
    exit 1
}

# Set error trap
trap 'handle_error $LINENO' ERR

# Check for required dependencies
check_dependencies() {
    log_info "Checking required dependencies..."
    
    local dependencies=("docker" "docker-compose" "curl" "pnpm" "npx")
    local missing_deps=()
    
    for dep in "${dependencies[@]}"; do
        if ! command -v "$dep" &> /dev/null; then
            missing_deps+=("$dep")
        fi
    done
    
    if [ ${#missing_deps[@]} -ne 0 ]; then
        log_error "Missing dependencies: ${missing_deps[*]}"
        log_error "Please install the required dependencies before running this script."
        exit 1
    fi
    
    log_success "All dependencies are installed"
}

# Check if we're in the right directory
check_directory() {
    log_info "Checking current directory..."
    
    if [ ! -f "package.json" ]; then
        log_error "package.json not found. Make sure you're in the project root."
        exit 1
    fi
    
    # Ensure production env file exists
    if [ ! -f "$ENV_FILE" ]; then
        log_error "$ENV_FILE not found. Please create it before deployment."
        exit 1
    fi
    
    # Ensure compose file exists
    if [ ! -f "$COMPOSE_FILE" ]; then
        log_error "$COMPOSE_FILE not found. Please create it before deployment."
        exit 1
    fi
    
    log_success "All required files found"
}

# Create backup of the current application state
backup_application() {
    log_info "Creating application backup..."
    
    # Create backup directory if it doesn't exist
    mkdir -p "$BACKUP_DIR/app"
    
    # Backup important configuration files
    tar -czf "$BACKUP_DIR/app/config_${TIMESTAMP}.tar.gz" *.json *.yml *.yaml "$ENV_FILE" 2>/dev/null || true
    
    log_success "Application configuration backed up at $BACKUP_DIR/app/config_${TIMESTAMP}.tar.gz"
}

# Backup the database
backup_database() {
    log_info "Checking for existing database to backup..."
    
    if docker-compose -f "$COMPOSE_FILE" ps postgres 2>/dev/null | grep -q "Up"; then
        log_info "Creating database backup..."
        mkdir -p "$BACKUP_DIR/db"
        
        # Attempt to create a database backup with timeout
        if timeout 60s docker-compose -f "$COMPOSE_FILE" exec -T postgres pg_dump -U postgres quincaillerie > "$BACKUP_DIR/db/quincaillerie_${TIMESTAMP}.sql"; then
            log_success "Database backup created at $BACKUP_DIR/db/quincaillerie_${TIMESTAMP}.sql"
            
            # Compress the backup to save space
            gzip "$BACKUP_DIR/db/quincaillerie_${TIMESTAMP}.sql"
            log_success "Database backup compressed"
            
            # Remove old backups (keep last 5)
            if [ "$(ls -A $BACKUP_DIR/db | wc -l)" -gt 5 ]; then
                log_info "Removing old backups (keeping latest 5)..."
                ls -t "$BACKUP_DIR/db" | tail -n +6 | xargs -I {} rm "$BACKUP_DIR/db/{}"
            fi
        else
            log_warning "Database backup failed or timed out"
        fi
    else
        log_warning "No running database found, skipping backup..."
    fi
}

# Build and prepare the application
build_application() {
    log_info "Installing dependencies..."
    pnpm install --frozen-lockfile
    
    log_info "Generating Prisma client..."
    npx prisma generate
    
    log_info "Building application..."
    pnpm run build
}

# Deploy the application
deploy_application() {
    log_info "Stopping current containers..."
    docker-compose -f "$COMPOSE_FILE" down || true
    
    log_info "Starting containers with new version..."
    docker-compose -f "$COMPOSE_FILE" up -d --build
    
    log_info "Running database migrations..."
    sleep 5 # Give the database some time to start
    npx prisma migrate deploy
}

# Check if the application is running correctly
health_check() {
    log_info "Performing health check..."
    
    # Wait a bit longer for services to fully start
    sleep 10
    
    for ((i=1; i<=$HEALTH_CHECK_RETRIES; i++)); do
        log_info "Health check attempt $i of $HEALTH_CHECK_RETRIES..."
        
        if curl -s "$HEALTH_CHECK_URL" | grep -q "ok"; then
            log_success "Health check passed! API is running."
            return 0
        else
            log_warning "Health check failed. Waiting ${HEALTH_CHECK_DELAY}s before retrying..."
            sleep $HEALTH_CHECK_DELAY
        fi
    done
    
    log_error "Health check failed after $HEALTH_CHECK_RETRIES attempts"
    log_error "Checking container logs..."
    docker-compose -f "$COMPOSE_FILE" logs api --tail 50 | tee -a "$LOG_FILE"
    
    # Ask the user if they want to rollback
    read -p "Do you want to rollback to the previous version? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rollback
    else
        log_warning "Deployment may have issues but rollback was declined"
        return 1
    fi
}

# Rollback to previous version if deployment fails
rollback() {
    log_warning "Rolling back to previous version..."
    
    # Stop current containers
    docker-compose -f "$COMPOSE_FILE" down
    
    # Restore from backup if available
    if [ -f "$BACKUP_DIR/app/config_${TIMESTAMP}.tar.gz" ]; then
        log_info "Restoring configuration files..."
        tar -xzf "$BACKUP_DIR/app/config_${TIMESTAMP}.tar.gz"
    fi
    
    # Start previous containers
    log_info "Starting previous version..."
    docker-compose -f "$COMPOSE_FILE" up -d
    
    log_warning "Rollback completed. Please check the application manually."
}

# Clean up function
cleanup() {
    log_info "Cleaning up..."
    
    # Remove build artifacts
    rm -rf dist || true
    
    # Remove node_modules (optional, comment out if you want to keep them)
    # rm -rf node_modules || true
    
    # Prune unused Docker images to save space
    docker image prune -f
    
    log_success "Cleanup completed"
}

# Main deployment process
main() {
    log_info "Starting deployment process for $APP_NAME..."
    
    check_dependencies
    check_directory
    backup_application
    backup_database
    build_application
    deploy_application
    
    if health_check; then
        cleanup
        log_success "Deployment completed successfully!"
    else
        log_error "Deployment failed health check"
        exit 1
    fi
}

# Execute main function
main