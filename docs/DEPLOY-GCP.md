# Google Cloud Platform Deployment Guide

This guide will help you deploy the Accounts Turbo application to Google Cloud Platform using Cloud Run and Cloud SQL.

## 🏗️ Architecture

- **Backend**: NestJS API deployed to Cloud Run
- **Frontend**: React SPA deployed to Cloud Run  
- **Database**: PostgreSQL on Cloud SQL
- **Images**: Built via GitHub Actions, stored in Artifact Registry
- **Networking**: HTTPS with automatic SSL certificates

## 📋 Prerequisites

1. **Google Cloud Account** with billing enabled
2. **gcloud CLI** installed and configured
3. **GitHub repository** with your code
4. **Docker** installed locally (for testing)

## 🚀 Deployment Steps

### Step 1: Set up Google Cloud Resources

1. **Run the setup script**:
   ```bash
   chmod +x scripts/setup-gcp.sh
   ./scripts/setup-gcp.sh your-project-id
   ```

2. **Create Service Account for GitHub Actions**:
   ```bash
   # Create service account
   gcloud iam service-accounts create github-actions \
       --display-name="GitHub Actions" \
       --description="Service account for GitHub Actions deployments"

   # Add required roles
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
       --member="serviceAccount:github-actions@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
       --role="roles/run.admin"

   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
       --member="serviceAccount:github-actions@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
       --role="roles/storage.admin"

   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
       --member="serviceAccount:github-actions@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
       --role="roles/artifactregistry.admin"

   # Generate key file
   gcloud iam service-accounts keys create key.json \
       --iam-account=github-actions@YOUR_PROJECT_ID.iam.gserviceaccount.com
   ```

### Step 2: Configure GitHub Secrets

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `GCP_PROJECT_ID` | Your GCP Project ID | `accounts-turbo-123456` |
| `GCP_SA_KEY` | Service Account JSON | `{"type": "service_account"...}` |
| `API_KEY` | Generated API key | `abc123xyz789...` |
| `DB_HOST` | Cloud SQL IP address | `34.123.45.67` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `app_user` |
| `DB_PASSWORD` | Database password | `secure_password` |
| `DB_DATABASE` | Database name | `turbo_db` |
| `CORS_ORIGINS` | Frontend URLs for CORS | `https://accounts-turbo-web-[hash]-uc.a.run.app` |
| `VITE_API_BASE_URL` | Backend URL for frontend | `https://accounts-turbo-api-[hash]-uc.a.run.app` |

### Step 3: Deploy via GitHub Actions

1. **Create a `deploy` branch**:
   ```bash
   git checkout -b deploy
   git push origin deploy
   ```

2. **The deployment will start automatically** when you push to the `deploy` branch.

3. **Monitor the deployment** in GitHub Actions tab.

### Step 4: Get Your Application URLs

After successful deployment, you'll get two URLs:
- **Backend API**: `https://accounts-turbo-api-[hash]-uc.a.run.app`
- **Frontend Web**: `https://accounts-turbo-web-[hash]-uc.a.run.app`

## 🔧 Local Development with GCP Database

To test locally with the GCP database:

1. **Create `.env.gcp`** from `.env.gcp.example`
2. **Download service account key** to project root
3. **Run with GCP database**:
   ```bash
   docker-compose -f docker-compose.gcp.yml up
   ```

## 🎯 Environment Management

### Development
- Local PostgreSQL via `docker-compose.yml`
- Local environment variables in `.env` files

### Testing  
- GCP Cloud SQL via `docker-compose.gcp.yml`
- GCP environment variables in `.env.gcp`

### Production
- Cloud Run services
- Environment variables via GitHub Secrets
- Automatic HTTPS and scaling

## 📊 Monitoring & Logging

- **Cloud Run Logs**: View in GCP Console → Cloud Run → Service → Logs
- **Application Logs**: Security events, API requests, errors
- **Database Monitoring**: Cloud SQL → Monitoring tab
- **Performance**: Cloud Run → Metrics tab

## 🔒 Security Features

- **API Key Authentication**: All endpoints protected
- **Rate Limiting**: Multi-tier protection
- **HTTPS**: Automatic SSL certificates
- **Security Headers**: Helmet.js protection
- **CORS**: Configured for your frontend domains
- **Database**: Private Cloud SQL instance

## 💰 Cost Optimization

- **Cloud Run**: Pay-per-request, scales to zero
- **Cloud SQL**: db-f1-micro instance (cheapest tier)
- **Storage**: Artifact Registry for images
- **Free Tier**: Significant free allowances

## 🚨 Troubleshooting

### Common Issues

1. **"Service not found"**: Check region and service name
2. **Database connection failed**: Verify IP allowlisting
3. **CORS errors**: Update CORS_ORIGINS with actual frontend URL
4. **Build failures**: Check Dockerfile and dependencies

### Debug Commands

```bash
# Check Cloud Run services
gcloud run services list

# View service logs
gcloud run services logs tail accounts-turbo-api

# Check Cloud SQL status
gcloud sql instances list

# Test database connection
gcloud sql connect accounts-turbo-db --user=app_user
```

## 🔄 Updates & Maintenance

1. **Code Updates**: Push to `deploy` branch triggers redeployment
2. **Database Migrations**: Handle via application startup or manual scripts
3. **Scaling**: Configure via Cloud Run console
4. **Monitoring**: Set up alerting policies in GCP Console

## 📈 Next Steps

- Set up **custom domain** names
- Configure **CDN** for static assets
- Add **monitoring alerts**
- Set up **automated backups**
- Configure **multiple environments** (staging/production)
