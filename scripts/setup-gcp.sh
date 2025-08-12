#!/bin/bash

# Google Cloud Setup Script for Accounts Turbo
# Run this script to set up your GCP resources

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up Google Cloud resources for Accounts Turbo${NC}"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${RED}❌ gcloud CLI is not installed. Please install it first.${NC}"
    echo "Visit: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Variables (update these for your project)
PROJECT_ID="${1:-accounts-turbo-$(date +%s)}"
REGION="us-central1"
DB_INSTANCE="accounts-turbo-db"
DB_NAME="turbo_db"
DB_USER="app_user"
DB_PASSWORD="$(openssl rand -base64 32)"
API_KEY="$(openssl rand -base64 32)"

echo -e "${YELLOW}📋 Configuration:${NC}"
echo "Project ID: $PROJECT_ID"
echo "Region: $REGION"
echo "Database Instance: $DB_INSTANCE"
echo ""

# Set project
echo -e "${GREEN}🔧 Setting up project: $PROJECT_ID${NC}"
gcloud config set project $PROJECT_ID

# Enable required APIs
echo -e "${GREEN}🔌 Enabling required APIs...${NC}"
gcloud services enable \
    cloudbuild.googleapis.com \
    run.googleapis.com \
    sqladmin.googleapis.com \
    artifactregistry.googleapis.com \
    containerregistry.googleapis.com

# Create Artifact Registry repository
echo -e "${GREEN}📦 Creating Artifact Registry repository...${NC}"
gcloud artifacts repositories create accounts-turbo \
    --repository-format=docker \
    --location=$REGION \
    --description="Docker repository for Accounts Turbo" || true

# Create Cloud SQL instance
echo -e "${GREEN}🗄️ Creating Cloud SQL PostgreSQL instance...${NC}"
gcloud sql instances create $DB_INSTANCE \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=$REGION \
    --storage-type=SSD \
    --storage-size=10GB \
    --storage-auto-increase \
    --backup-start-time=03:00 \
    --maintenance-window-day=SUN \
    --maintenance-window-hour=04 \
    --enable-ip-alias || echo "Instance might already exist"

# Set database password
echo -e "${GREEN}🔐 Setting database password...${NC}"
gcloud sql users set-password postgres \
    --instance=$DB_INSTANCE \
    --password=$DB_PASSWORD

# Create application database user
echo -e "${GREEN}👤 Creating application database user...${NC}"
gcloud sql users create $DB_USER \
    --instance=$DB_INSTANCE \
    --password=$DB_PASSWORD

# Create database
echo -e "${GREEN}🗃️ Creating application database...${NC}"
gcloud sql databases create $DB_NAME \
    --instance=$DB_INSTANCE

# Get database connection info
DB_CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE --format="value(connectionName)")
DB_IP=$(gcloud sql instances describe $DB_INSTANCE --format="value(ipAddresses[0].ipAddress)")

echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo -e "${YELLOW}📋 Important Information:${NC}"
echo "Project ID: $PROJECT_ID"
echo "Database Instance: $DB_INSTANCE"
echo "Database Name: $DB_NAME"
echo "Database User: $DB_USER"
echo "Database Password: $DB_PASSWORD"
echo "Database Connection Name: $DB_CONNECTION_NAME"
echo "Database IP: $DB_IP"
echo "Generated API Key: $API_KEY"
echo ""
echo -e "${YELLOW}🔧 Next Steps:${NC}"
echo "1. Add these secrets to your GitHub repository:"
echo "   - GCP_PROJECT_ID: $PROJECT_ID"
echo "   - GCP_SA_KEY: (Service Account JSON - see instructions below)"
echo "   - API_KEY: $API_KEY"
echo "   - DB_HOST: $DB_IP"
echo "   - DB_PORT: 5432"
echo "   - DB_USERNAME: $DB_USER"
echo "   - DB_PASSWORD: $DB_PASSWORD"
echo "   - DB_DATABASE: $DB_NAME"
echo "   - CORS_ORIGINS: https://accounts-turbo-web-[hash]-uc.a.run.app"
echo "   - VITE_API_BASE_URL: https://accounts-turbo-api-[hash]-uc.a.run.app"
echo ""
echo -e "${YELLOW}🔑 Create Service Account:${NC}"
echo "gcloud iam service-accounts create github-actions \\"
echo "    --display-name='GitHub Actions' \\"
echo "    --description='Service account for GitHub Actions deployments'"
echo ""
echo "gcloud projects add-iam-policy-binding $PROJECT_ID \\"
echo "    --member='serviceAccount:github-actions@$PROJECT_ID.iam.gserviceaccount.com' \\"
echo "    --role='roles/run.admin'"
echo ""
echo "gcloud projects add-iam-policy-binding $PROJECT_ID \\"
echo "    --member='serviceAccount:github-actions@$PROJECT_ID.iam.gserviceaccount.com' \\"
echo "    --role='roles/storage.admin'"
echo ""
echo "gcloud projects add-iam-policy-binding $PROJECT_ID \\"
echo "    --member='serviceAccount:github-actions@$PROJECT_ID.iam.gserviceaccount.com' \\"
echo "    --role='roles/artifactregistry.admin'"
echo ""
echo "gcloud iam service-accounts keys create key.json \\"
echo "    --iam-account=github-actions@$PROJECT_ID.iam.gserviceaccount.com"
echo ""
echo "# Copy the contents of key.json to GCP_SA_KEY secret in GitHub"
