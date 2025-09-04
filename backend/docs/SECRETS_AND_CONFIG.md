# SocialSync Backend - Secrets & Configuration Guide

## 🔐 CRITICAL SECURITY INFORMATION

> **⚠️ WARNING**: This document contains sensitive configuration information. 
> - **NEVER** commit actual secrets to version control
> - **ALWAYS** use `.env` files for local development
> - **USE** secure secret management (AWS Secrets Manager, HashiCorp Vault) in production

---

## Table of Contents
1. [Default Credentials](#default-credentials)
2. [Environment Variables](#environment-variables)
3. [Service URLs & Ports](#service-urls--ports)
4. [JWT Configuration](#jwt-configuration)
5. [Database Configuration](#database-configuration)
6. [Production Secrets](#production-secrets)
7. [Security Best Practices](#security-best-practices)

---

## Default Credentials

### 🚀 Development Environment

#### PostgreSQL Database
```yaml
Host: localhost (or 'postgres' in Docker)
Port: 5432
Database: socialsyncdb
Username: socialsync
Password: password
```

#### Sample Users (from seed data)
```yaml
User 1:
  Email: john.doe@example.com
  Password: securepassword
  Role: Patient

User 2:
  Email: jane.smith@example.com
  Password: securepassword123
  Role: Practitioner
```

#### Admin Access (if configured)
```yaml
Email: admin@socialsync.com
Password: AdminPass123!
```

---

## Environment Variables

### Complete `.env` Configuration

Create a `.env` file in the backend directory:

```bash
# ============================================
# DATABASE CONFIGURATION
# ============================================
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=socialsync
POSTGRES_PASSWORD=your_secure_password_here
POSTGRES_DATABASE=socialsyncdb

# For Docker Compose
POSTGRES_DB=socialsyncdb  # Alternative name used by postgres image
PGDATA=/var/lib/postgresql/data/pgdata

# ============================================
# JWT AUTHENTICATION
# ============================================
# Generate secure keys:
# python -c "import secrets; print(secrets.token_urlsafe(64))"
JWT_SECRET_KEY=your-256-bit-secret-key-minimum-32-characters-long-change-in-production
JWT_REFRESH_SECRET_KEY=different-256-bit-refresh-secret-key-minimum-32-characters-long
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# ============================================
# SERVICE CONFIGURATION
# ============================================
# For Docker networking
AUTH_SERVICE_URL=http://auth-service:8001
PATIENT_SERVICE_URL=http://patient-service:8002
PRACTITIONER_SERVICE_URL=http://practitioner-service:8003
SESSION_SERVICE_URL=http://session-service:8004

# ============================================
# CORS CONFIGURATION
# ============================================
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:8080
CORS_CREDENTIALS=true
CORS_METHODS=GET,POST,PUT,DELETE,OPTIONS,PATCH
CORS_HEADERS=*

# ============================================
# APPLICATION SETTINGS
# ============================================
ENVIRONMENT=development
DEBUG=true
LOG_LEVEL=INFO
DATABASE_ECHO=false

# ============================================
# API GATEWAY
# ============================================
GATEWAY_TIMEOUT=30
MAX_REQUEST_SIZE=10485760  # 10MB
RATE_LIMIT_ENABLED=false
RATE_LIMIT_REQUESTS=1000
RATE_LIMIT_PERIOD=3600  # 1 hour

# ============================================
# SECURITY
# ============================================
BCRYPT_ROUNDS=12
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SPECIAL=true

# ============================================
# EMAIL CONFIGURATION (Future)
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM=noreply@socialsync.com
SMTP_TLS=true

# ============================================
# REDIS CACHE (Future)
# ============================================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# ============================================
# MONITORING (Future)
# ============================================
SENTRY_DSN=
PROMETHEUS_ENABLED=false
GRAFANA_ENABLED=false
```

### Generate Secure Secrets

#### Generate JWT Secrets
```bash
# Generate secure JWT secret
python3 -c "import secrets; print('JWT_SECRET_KEY=' + secrets.token_urlsafe(64))"

# Generate secure refresh token secret
python3 -c "import secrets; print('JWT_REFRESH_SECRET_KEY=' + secrets.token_urlsafe(64))"
```

#### Generate Database Password
```bash
# Generate secure database password
python3 -c "import secrets; import string; alphabet = string.ascii_letters + string.digits + '!@#$%^&*'; print(''.join(secrets.choice(alphabet) for i in range(32)))"
```

---

## Service URLs & Ports

### Development URLs

| Service | Internal URL | External URL | Port | Purpose |
|---------|-------------|--------------|------|---------|
| API Gateway | http://gateway-service:8000 | http://localhost:8000 | 8000 | Main entry point |
| Auth Service | http://auth-service:8001 | http://localhost:8001 | 8001 | Authentication |
| Patient Service | http://patient-service:8002 | http://localhost:8002 | 8002 | Patient management |
| Practitioner Service | http://practitioner-service:8003 | http://localhost:8003 | 8003 | Practitioner management |
| Session Service | http://session-service:8004 | http://localhost:8004 | 8004 | Session scheduling |
| PostgreSQL | postgres:5432 | localhost:5432 | 5432 | Database |
| Redis (Future) | redis:6379 | localhost:6379 | 6379 | Cache |

### Docker Network Configuration
```yaml
Network Name: socialsync-network
Driver: bridge
Internal DNS: Enabled (services can reach each other by name)
```

### Production URLs (Examples)
```
API Gateway: https://api.socialsync.com
Documentation: https://api.socialsync.com/docs
Health Check: https://api.socialsync.com/health
Metrics: https://metrics.socialsync.com
```

---

## JWT Configuration

### Token Structure

#### Access Token Claims
```json
{
  "sub": "1",                          // User ID
  "email": "user@example.com",         // User email
  "role": "patient",                   // User role
  "type": "access",                    // Token type
  "exp": 1234567890,                   // Expiration (30 min)
  "iat": 1234567890                    // Issued at
}
```

#### Refresh Token Claims
```json
{
  "sub": "1",                          // User ID
  "email": "user@example.com",         // User email
  "role": "patient",                   // User role
  "type": "refresh",                   // Token type
  "exp": 1234567890,                   // Expiration (7 days)
  "iat": 1234567890                    // Issued at
}
```

### Token Usage

#### Authorization Header
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Token Refresh Flow
```bash
# 1. Get initial tokens
POST /auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

# Response
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 1800
}

# 2. Refresh when expired
POST /auth/refresh
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## Database Configuration

### Connection String Format

#### PostgreSQL
```
postgresql+asyncpg://user:password@host:port/database
```

#### Examples
```bash
# Local development
postgresql+asyncpg://socialsync:password@localhost:5432/socialsyncdb

# Docker
postgresql+asyncpg://socialsync:password@postgres:5432/socialsyncdb

# Production (AWS RDS)
postgresql+asyncpg://produser:$3cur3P@55@socialsync.cluster-xxx.us-east-1.rds.amazonaws.com:5432/socialsync_prod
```

### Database Migrations

#### Initial Setup
```bash
# Create database
psql -U postgres -c "CREATE DATABASE socialsyncdb;"

# Create user
psql -U postgres -c "CREATE USER socialsync WITH PASSWORD 'password';"

# Grant privileges
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE socialsyncdb TO socialsync;"

# Run migrations
psql -U socialsync -d socialsyncdb -f database/socialsync_postgres.sql
```

#### Connection Pool Settings
```python
# Recommended settings
POOL_SIZE = 20
MAX_OVERFLOW = 40
POOL_PRE_PING = True
POOL_RECYCLE = 3600  # 1 hour
```

---

## Production Secrets

### AWS Secrets Manager

```bash
# Store secrets
aws secretsmanager create-secret \
  --name socialsync/production/database \
  --secret-string '{
    "username":"produser",
    "password":"$3cur3P@55w0rd",
    "host":"socialsync.cluster-xxx.rds.amazonaws.com",
    "port":"5432",
    "database":"socialsync_prod"
  }'

# Retrieve in application
import boto3
import json

client = boto3.client('secretsmanager')
response = client.get_secret_value(SecretId='socialsync/production/database')
secrets = json.loads(response['SecretString'])
```

### Environment-Specific Configurations

#### Development
```bash
ENVIRONMENT=development
DEBUG=true
LOG_LEVEL=DEBUG
DATABASE_ECHO=true
CORS_ORIGINS=*
```

#### Staging
```bash
ENVIRONMENT=staging
DEBUG=false
LOG_LEVEL=INFO
DATABASE_ECHO=false
CORS_ORIGINS=https://staging.socialsync.com
```

#### Production
```bash
ENVIRONMENT=production
DEBUG=false
LOG_LEVEL=WARNING
DATABASE_ECHO=false
CORS_ORIGINS=https://app.socialsync.com
```

---

## Security Best Practices

### 1. Secret Management

```bash
# ❌ NEVER DO THIS
JWT_SECRET_KEY=simple_key_123

# ✅ DO THIS INSTEAD
JWT_SECRET_KEY=hJ3kL9mN2pQ5rS8tV1wX4yZ7aB0cD3eF6gH9iJ2kL5mN8pQ1rS4tV7wX0yZ3aB6c
```

### 2. Password Requirements

```python
# Enforce in production
PASSWORD_POLICY = {
    "min_length": 12,
    "require_uppercase": True,
    "require_lowercase": True,
    "require_numbers": True,
    "require_special": True,
    "special_chars": "!@#$%^&*()_+-=[]{}|;:,.<>?"
}
```

### 3. Rate Limiting

```nginx
# Nginx configuration
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api/ {
    limit_req zone=api burst=20 nodelay;
    proxy_pass http://backend;
}
```

### 4. HTTPS/TLS Configuration

```nginx
# Strong SSL configuration
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers HIGH:!aNULL:!MD5;
ssl_prefer_server_ciphers on;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
```

### 5. Database Security

```sql
-- Create read-only user for reporting
CREATE USER reporting_user WITH PASSWORD 'ReadOnly$3cur3';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO reporting_user;

-- Revoke unnecessary privileges
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

---

## Quick Connection Strings

### Copy-Paste Ready Configurations

#### Local Development
```bash
# Database
postgresql+asyncpg://socialsync:password@localhost:5432/socialsyncdb

# API Gateway
http://localhost:8000

# Frontend CORS
http://localhost:5173
```

#### Docker Development
```bash
# Database
postgresql+asyncpg://socialsync:password@postgres:5432/socialsyncdb

# Services (internal)
http://auth-service:8001
http://patient-service:8002
http://practitioner-service:8003
http://session-service:8004
```

#### Testing
```bash
# Test user credentials
Email: john.doe@example.com
Password: securepassword

# API testing base URL
http://localhost:8000

# Health check
curl http://localhost:8000/health
```

---

## Troubleshooting Common Issues

### Database Connection Failed
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Test connection
psql -h localhost -U socialsync -d socialsyncdb

# Check logs
docker logs socialsync-postgres
```

### JWT Token Invalid
```bash
# Verify secret keys match
echo $JWT_SECRET_KEY

# Decode token (for debugging only)
python3 -c "import jwt; print(jwt.decode('your_token', options={'verify_signature': False}))"
```

### Service Discovery Failed
```bash
# Check Docker network
docker network inspect socialsync-network

# Test internal DNS
docker exec socialsync-gateway ping auth-service
```

---

## Emergency Procedures

### Reset All Passwords
```bash
# 1. Generate new passwords
./scripts/generate_secrets.sh

# 2. Update .env file
nano .env

# 3. Restart services
docker-compose down
docker-compose up -d

# 4. Force all users to reset passwords
psql -U socialsync -d socialsyncdb -c "UPDATE Users SET password_reset_required = true;"
```

### Revoke All Tokens
```python
# Change JWT secret to invalidate all tokens
NEW_SECRET = secrets.token_urlsafe(64)
# Update .env file with new secret
# Restart all services
```

---

## Contact Information

### Security Issues
- Email: security@socialsync.com
- PGP Key: [Public key fingerprint]

### DevOps Support
- Slack: #backend-support
- Email: devops@socialsync.com

### On-Call
- PagerDuty: socialsync.pagerduty.com
- Emergency: +1-XXX-XXX-XXXX

---

## Appendix: Complete Environment Template

Save as `.env.production`:

```bash
# Production Environment Configuration
# Generated: 2024-01-01
# Version: 1.0.0

# [Copy the complete configuration from above]
# Remember to:
# 1. Replace all placeholder values
# 2. Use strong, unique passwords
# 3. Store in secure location
# 4. Never commit to version control
```

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Classification**: CONFIDENTIAL