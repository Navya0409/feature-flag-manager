# Deployment Guide

This guide covers deploying the Feature Flag Manager to production.

## Architecture Overview

```
┌─────────────────┐
│  Frontend       │
│  (Vercel)       │
└────────┬────────┘
         │
         ├─────────────────────┐
         │                     │
┌────────▼────────┐   ┌────────▼────────┐
│  Backend API    │   │  Static Assets  │
│  (Railway)      │   │  (CloudFront)   │
└────────┬────────┘   └─────────────────┘
         │
┌────────▼────────────────────┐
│  MongoDB (Atlas)            │
│  Groq API (External)        │
└─────────────────────────────┘
```

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables documented
- [ ] Database migrations tested
- [ ] API rate limits configured
- [ ] CORS properly configured
- [ ] HTTPS enforced
- [ ] Secrets management in place
- [ ] Monitoring/logging setup
- [ ] Backup strategy defined
- [ ] Rollback procedure documented

## Deployment Options

### Option 1: Vercel (Recommended for Frontend)

#### Step 1: Prepare Frontend

```bash
cd client
npm run build
# Creates ./dist/ with optimized build
```

#### Step 2: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel --prod
```

**Environment Variables in Vercel Dashboard**:
```
VITE_API_BASE_URL=https://api.yourdomain.com
```

### Option 2: Railway (Recommended for Backend)

#### Step 1: Create Railway Project

1. Sign up at https://railway.app
2. Create new project
3. Select "Deploy from GitHub"
4. Connect your repository

#### Step 2: Configure Environment

In Railway Dashboard:
1. Go to Variables
2. Add all variables from `.env`:
   ```
   MONGO_URI=mongodb+srv://...
   JWT_SECRET=...
   JWT_REFRESH_SECRET=...
   GROQ_API_KEY=...
   PORT=3000
   CLIENT_URL=https://yourdomain.com
   NODE_ENV=production
   ```

#### Step 3: Deploy

Railway auto-deploys on GitHub push.

### Option 3: Docker Deployment

#### Create Dockerfile for Backend

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY server/package*.json ./server/
COPY package*.json ./

# Install dependencies
RUN cd server && npm ci --only=production

# Copy source
COPY server ./server

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/v1/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start
CMD ["node", "server/index.js"]
```

#### Create Dockerfile for Frontend

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client ./
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:5.0
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      MONGO_URI: mongodb://root:${MONGO_PASSWORD}@mongodb:27017/feature-flag-manager?authSource=admin
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      GROQ_API_KEY: ${GROQ_API_KEY}
      CLIENT_URL: ${CLIENT_URL}
    depends_on:
      - mongodb
    ports:
      - "5000:5000"

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    environment:
      VITE_API_BASE_URL: http://backend:5000
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

## Database Setup (MongoDB Atlas)

### Step 1: Create Cluster

1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create new cluster (Free tier available)
3. Choose region close to users
4. Name: `feature-flag-manager`

### Step 2: Create Database User

1. Go to Database Access
2. Create user (e.g., `ffm-app`)
3. Generate strong password
4. Select "Read and write to any database"

### Step 3: Get Connection String

1. Go to Clusters → Connect
2. Select "Connect your application"
3. Copy connection string
4. Add to environment: `MONGO_URI=mongodb+srv://...`

### Step 4: Create Database

```bash
# Using mongosh through Atlas
mongosh "mongodb+srv://ffm-app:PASSWORD@cluster.mongodb.net/feature-flag-manager"

# Run seed
npm run seed
```

## SSL/HTTPS with Custom Domain

### Using Cloudflare (Free)

1. Add domain to Cloudflare
2. Update nameservers
3. Set SSL/TLS to "Full"
4. Create DNS records:
   ```
   api.domain.com → backend URL
   domain.com → frontend URL
   ```

### Using Let's Encrypt

```bash
# For backends on Railway/Docker
# They handle SSL automatically

# For custom servers:
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com
```

## Environment-Specific Configuration

### Development
```
NODE_ENV=development
JWT_EXPIRY=24h
RATE_LIMIT=1000 req/15min
```

### Staging
```
NODE_ENV=staging
JWT_EXPIRY=12h
RATE_LIMIT=100 req/15min
GROQ_MODEL=llama3-8b-8192
```

### Production
```
NODE_ENV=production
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
RATE_LIMIT=50 req/15min
LOG_LEVEL=error
```

## Monitoring & Logging

### Backend Monitoring

```javascript
// Add to server/index.js
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Frontend Monitoring

```javascript
// In client/src/main.jsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
});
```

### Log Aggregation

**CloudWatch (AWS)**
```bash
npm install aws-lambda-log-helper

# In server/index.js
import { logger } from './utils/logger';
logger.info('Server started');
```

## Performance Optimization

### Database Indexing

```javascript
// Create in MongoDB Atlas or via mongosh
db.featureflags.createIndex({ "key": 1 });
db.featureflags.createIndex({ "environment": 1 });
db.auditlogs.createIndex({ "flagKey": 1, "timestamp": -1 });
db.users.createIndex({ "email": 1 });
```

### Caching Strategy

```javascript
// Add Redis for caching
import redis from 'redis';

const client = redis.createClient({
  socket: { host: process.env.REDIS_HOST }
});

// Cache flag evaluations
const cacheKey = `flag:${flagKey}:${userId}`;
const cached = await client.get(cacheKey);
if (cached) return JSON.parse(cached);
```

### CDN for Frontend Assets

```bash
# Vite already creates optimized assets
npm run build

# Upload ./client/dist to:
# - Vercel (automatic)
# - Netlify (automatic)
# - S3 + CloudFront (manual)
```

## Backup Strategy

### MongoDB Backups

**Atlas Automatic Backups** (Built-in):
- Daily snapshots retained for 35 days
- Point-in-time recovery

**Manual Backup**:
```bash
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/feature-flag-manager" \
  --out=/backups/$(date +%Y%m%d)
```

### Code Backups
- GitHub automatically stores code
- Enable branch protection
- Require PR reviews before merge

## Scaling Considerations

### Vertical Scaling
1. Increase server memory (Railway)
2. Upgrade database tier (MongoDB Atlas)
3. Add more CPU resources

### Horizontal Scaling
1. Run multiple server instances behind load balancer
2. Use session storage (Redis) instead of memory
3. Database replicas for read distribution

```javascript
// Use connection pooling
mongoose.connect(uri, {
  maxPoolSize: 100,
  minPoolSize: 10,
});
```

## Rollback Procedure

### If Backend Deployment Fails

```bash
# Railway
railway down # Stops current deployment
railway up   # Uses previous version

# Docker
docker rollback <image-id>

# Manual
git revert <commit-hash>
git push
```

### If Database Migration Fails

```bash
# Restore from backup
mongorestore --uri="mongodb+srv://..." /backup/feature-flag-manager

# Or point-in-time recovery in Atlas
```

## Security Hardening

### Headers & CORS

```javascript
// Already in server/index.js with Helmet
// Add custom headers:
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
```

### Rate Limiting

```javascript
// Production config
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  skip: (req) => req.user?.role === 'admin',
  message: 'Too many requests',
});
```

### Secret Management

```bash
# Never commit secrets!
# Use:
# - Railway Secrets
# - Vercel Environment Variables
# - AWS Secrets Manager
# - HashiCorp Vault
```

## Post-Deployment Validation

### Health Checks

```bash
# Frontend accessible
curl -I https://yourdomain.com

# Backend health
curl https://api.yourdomain.com/api/v1/health

# Database connectivity
curl -H "Authorization: Bearer $TOKEN" \
  https://api.yourdomain.com/api/v1/flags
```

### Smoke Tests

```bash
# Test core flows
1. Login as admin
2. Create a flag
3. Toggle flag (trigger impact analysis)
4. View audit log
5. Test flag evaluation via SDK
```

### Performance Monitoring

```bash
# Monitor metrics
- API response times (aim for <200ms)
- Database query times (aim for <50ms)
- Error rates (aim for <0.1%)
- Uptime (aim for 99.9%)
```

## Maintenance

### Regular Tasks

**Weekly**:
- Review error logs
- Check performance metrics
- Monitor API usage

**Monthly**:
- Backup verification
- Security updates
- Dependency updates

**Quarterly**:
- Load testing
- Disaster recovery drill
- Architecture review

## Support & Escalation

1. **Monitoring**: Set up alerts for critical errors
2. **On-call**: Establish rotation for production issues
3. **Runbooks**: Document common issues
4. **Communication**: Notify users of changes

---

For local development, see SETUP.md
For API documentation, see README.md
