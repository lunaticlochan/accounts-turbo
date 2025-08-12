# Deployment Guide

## Environment Variables Configuration

This application uses environment variables for all configuration to ensure secure cloud deployment.

### 🔧 Local Development

1. **Copy environment files:**
   ```bash
   cp .env.example .env
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```

2. **Start application:**
   ```bash
   docker-compose up -d
   ```

### 🌐 Cloud Deployment

#### Backend Environment Variables

Set these in your cloud provider (Railway, Render, Fly.io, etc.):

```bash
NODE_ENV=production
PORT=3000
DB_HOST=your-database-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-secure-password
DB_DATABASE=your-database-name
API_KEY=your-production-api-key-change-this
CORS_ORIGINS=https://your-frontend.vercel.app,https://your-frontend.netlify.app
```

#### Frontend Environment Variables

```bash
VITE_API_BASE_URL=https://your-backend.railway.app
VITE_API_KEY=your-production-api-key-change-this
VITE_NODE_ENV=production
```

### 🚀 Deployment Steps

1. **Push to `deploy` branch** to trigger GitHub Actions
2. **Configure environment variables** in your cloud provider
3. **Deploy the built Docker images**

### 🔒 Security Notes

- **Change default API_KEY** for production
- **Use strong database passwords**
- **Restrict CORS_ORIGINS** to your actual domains
- **Never commit `.env` files** to git

### 📱 Cloud Provider Examples

#### Railway
- Backend: Auto-deploys from GitHub
- Database: PostgreSQL addon
- Environment: Set in Railway dashboard

#### Vercel + Railway
- Frontend: Deploy to Vercel
- Backend + DB: Deploy to Railway
- Connect via environment variables

#### Render
- All-in-one deployment
- Set environment variables in Render dashboard
- Use Render PostgreSQL service
