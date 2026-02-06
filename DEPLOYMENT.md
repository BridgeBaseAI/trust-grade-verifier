# Deployment Guide - Trust-Grade Verifier

This guide covers deployment procedures for the Trust-Grade AI-Blockchain Compliance Verifier platform.

## Manus Platform Deployment (Recommended)

### Quick Start

The platform is pre-configured for deployment on Manus infrastructure with zero additional configuration.

**Step 1: Create Checkpoint**
1. Navigate to Management UI → Dashboard
2. Review all completed features in the Preview panel
3. Click "Save Checkpoint" to capture current state
4. Provide descriptive message (e.g., "Initial production release")

**Step 2: Publish Application**
1. After checkpoint creation, click "Publish" button in header
2. Select deployment region
3. Configure custom domain (optional)
4. SSL/TLS automatically enabled
5. Deployment completes in 2-3 minutes

**Step 3: Configure Secrets**
1. Go to Management UI → Settings → Secrets
2. Verify all environment variables are set:
   - `DATABASE_URL`: Your MySQL connection string
   - `JWT_SECRET`: Session signing secret
   - `VITE_APP_ID`: Manus OAuth application ID
   - `OAUTH_SERVER_URL`: OAuth backend URL

### Environment Variables

**Required Secrets**
```
DATABASE_URL=mysql://user:password@host:3306/database
JWT_SECRET=your-secure-jwt-secret-min-32-chars
VITE_APP_ID=your-manus-oauth-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OWNER_OPEN_ID=your-owner-open-id
OWNER_NAME=Your Name
```

**Auto-Injected by Manus**
```
BUILT_IN_FORGE_API_KEY=automatically-provided
BUILT_IN_FORGE_API_URL=automatically-provided
VITE_FRONTEND_FORGE_API_KEY=automatically-provided
VITE_FRONTEND_FORGE_API_URL=automatically-provided
VITE_ANALYTICS_ENDPOINT=automatically-provided
VITE_ANALYTICS_WEBSITE_ID=automatically-provided
```

### Custom Domain Setup

1. In Management UI → Settings → Domains
2. Click "Add Custom Domain"
3. Follow DNS configuration instructions
4. Update nameservers at your domain registrar
5. SSL certificate auto-provisioned within 24 hours

### Monitoring & Logs

**View Application Logs**
1. Management UI → Dashboard
2. Scroll to "Recent Activity" section
3. Filter by date or event type

**Check Health Status**
1. Management UI → Dashboard
2. "Health Checks" section shows:
   - Server status
   - Database connectivity
   - API response times
   - Error rates

## External Deployment

For deployment outside Manus platform, follow these procedures.

### Prerequisites

- Node.js 22.13.0+
- MySQL 8.0+ or compatible database
- S3-compatible storage (AWS S3, MinIO, etc.)
- Sepolia testnet RPC endpoint access
- SSL/TLS certificate

### Database Setup

**Create MySQL Database**
```sql
CREATE DATABASE trust_grade_verifier CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON trust_grade_verifier.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
```

**Run Migrations**
```bash
export DATABASE_URL="mysql://app_user:secure_password@localhost:3306/trust_grade_verifier"
pnpm db:push
```

### Build & Deploy

**Build Application**
```bash
pnpm install
pnpm build
```

**Deploy with PM2**
```bash
npm install -g pm2

pm2 start dist/index.js --name "trust-grade-verifier" \
  --env DATABASE_URL="mysql://..." \
  --env JWT_SECRET="..." \
  --env NODE_ENV="production"

pm2 save
pm2 startup
```

**Deploy with Docker**
```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --prod

COPY dist ./dist
COPY drizzle ./drizzle

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/index.js"]
```

```bash
docker build -t trust-grade-verifier .
docker run -d \
  -p 3000:80 \
  -e DATABASE_URL="mysql://..." \
  -e JWT_SECRET="..." \
  trust-grade-verifier
```

### Nginx Configuration

```nginx
upstream app {
  server localhost:3000;
}

server {
  listen 80;
  server_name yourdomain.com;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;

  client_max_body_size 100M;

  location / {
    proxy_pass http://app;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /api/trpc {
    proxy_pass http://app;
    proxy_http_version 1.1;
    proxy_buffering off;
    proxy_set_header Connection "Upgrade";
    proxy_set_header Upgrade $http_upgrade;
  }
}
```

### S3 Storage Configuration

**AWS S3**
```bash
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_S3_BUCKET="your-bucket-name"
export AWS_S3_REGION="us-east-1"
```

**MinIO (Self-Hosted)**
```bash
export AWS_ACCESS_KEY_ID="minioadmin"
export AWS_SECRET_ACCESS_KEY="minioadmin"
export AWS_S3_ENDPOINT="https://minio.yourdomain.com"
export AWS_S3_BUCKET="trust-grade"
export AWS_S3_REGION="us-east-1"
```

## Pre-Deployment Checklist

- [ ] Database created and migrations applied
- [ ] All environment variables configured
- [ ] S3 storage credentials verified
- [ ] Sepolia RPC endpoint accessible
- [ ] SSL/TLS certificate installed
- [ ] Firewall rules allow HTTP/HTTPS
- [ ] Database backups configured
- [ ] Monitoring and alerting enabled
- [ ] Load balancer configured (if needed)
- [ ] CDN configured for static assets

## Post-Deployment Verification

**Health Check**
```bash
curl https://yourdomain.com/api/health
# Expected: 200 OK
```

**Database Connection**
```bash
curl https://yourdomain.com/api/trpc/auth.me
# Expected: 200 with user data or 401 if not authenticated
```

**Document Upload Test**
1. Sign in to application
2. Upload test document
3. Verify blockchain transaction created
4. Check Sepolia Etherscan for transaction

**Verification Test**
1. Visit public verification page
2. Upload same test document
3. Verify hash matches blockchain record

## Monitoring & Maintenance

### Performance Monitoring

Monitor these key metrics:
- API response times (target: <200ms)
- Database query times (target: <100ms)
- Blockchain transaction confirmation time (varies)
- Error rates (target: <0.1%)

### Database Maintenance

**Weekly**
```bash
mysql> OPTIMIZE TABLE documents, transactions, verifications, audit_reports;
```

**Monthly**
```bash
mysqldump -u user -p database > backup_$(date +%Y%m%d).sql
```

### Log Rotation

Configure logrotate for application logs:
```
/var/log/trust-grade-verifier/*.log {
  daily
  rotate 30
  compress
  delaycompress
  notifempty
  create 0640 app app
  sharedscripts
  postrotate
    systemctl reload trust-grade-verifier > /dev/null 2>&1 || true
  endscript
}
```

## Troubleshooting

**Database Connection Errors**
```bash
# Verify connection string
mysql -u user -p -h host database

# Check MySQL service
systemctl status mysql
```

**Blockchain Transaction Failures**
- Verify Sepolia testnet RPC endpoint is accessible
- Check wallet has sufficient testnet ETH for gas
- Review transaction gas price settings

**PDF Generation Issues**
- Verify S3 credentials and bucket permissions
- Check available disk space for temporary files
- Review PDF-lib version compatibility

**Authentication Failures**
- Verify Manus OAuth credentials
- Check JWT_SECRET is consistent across instances
- Review OAuth callback URL configuration

## Rollback Procedures

**Manus Platform**
1. Management UI → Dashboard
2. Click "Rollback" on previous checkpoint
3. Confirm rollback action
4. Application reverts to previous state

**External Deployment**
```bash
# With PM2
pm2 restart trust-grade-verifier

# With Docker
docker stop container-id
docker run -d ... previous-image-tag
```

## Support

For deployment issues:
- Check logs: `pm2 logs trust-grade-verifier`
- Review error messages in Management UI
- Submit support request at https://help.manus.im

---

**Last Updated**: February 2026  
**Platform**: Manus AI  
**Network**: Sepolia Testnet
