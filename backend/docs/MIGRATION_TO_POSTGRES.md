# Migration Guide: MySQL to PostgreSQL

## Overview
This document outlines the completed migration from MySQL to PostgreSQL for the SocialSync backend.

## What Changed

### 1. Database System
- **Before**: MySQL 8.0
- **After**: PostgreSQL 15 (Alpine)

### 2. Connection Details
- **Port**: Changed from 3306 to 5432
- **Driver**: Changed from `aiomysql` to `asyncpg`
- **URL Format**: `postgresql+asyncpg://user:pass@host:port/database`

### 3. Environment Variables
All `MYSQL_*` variables have been replaced with `POSTGRES_*`:
- `MYSQL_USER` → `POSTGRES_USER`
- `MYSQL_PASSWORD` → `POSTGRES_PASSWORD`
- `MYSQL_HOST` → `POSTGRES_HOST`
- `MYSQL_PORT` → `POSTGRES_PORT`
- `MYSQL_DATABASE_NAME` → `POSTGRES_DATABASE`

### 4. Schema Changes

| MySQL | PostgreSQL |
|-------|------------|
| `AUTO_INCREMENT` | `SERIAL` |
| `INT` | `INTEGER` |
| `ENUM('a','b','c')` | Custom type `CREATE TYPE enum_name AS ENUM('a','b','c')` |
| `ENGINE=InnoDB` | Not needed |

### 5. Dependencies Updated
**Removed:**
- aiomysql
- pymysql

**Added:**
- asyncpg (async PostgreSQL driver)
- psycopg2-binary (for migrations and tools)

## Quick Start

1. **Clean previous MySQL containers:**
```bash
docker-compose down -v
```

2. **Update your `.env` file:**
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

3. **Start PostgreSQL services:**
```bash
docker-compose up --build
```

## Data Migration (If You Have Existing MySQL Data)

### Option 1: Using pgloader (Recommended)
```bash
# Install pgloader
apt-get install pgloader  # Ubuntu/Debian
brew install pgloader      # macOS

# Create migration file
cat > migrate.load <<EOF
LOAD DATABASE
     FROM mysql://user:password@localhost/socialsyncdb
     INTO postgresql://user:password@localhost/socialsyncdb

WITH include drop, create tables, create indexes, reset sequences,
     workers = 8, concurrency = 1,
     multiple readers per thread, rows per range = 50000

SET maintenance_work_mem to '128MB',
    work_mem to '12MB'

CAST type enum to varchar drop typemod using remove-null-characters;
EOF

# Run migration
pgloader migrate.load
```

### Option 2: Manual Export/Import
```bash
# Export from MySQL
mysqldump -u user -p socialsyncdb > backup.sql

# Convert and import to PostgreSQL
# You'll need to manually adjust the SQL syntax
psql -U user -d socialsyncdb -f backup_converted.sql
```

## Verification

### Check Database Connection:
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U socialsync -d socialsyncdb

# List tables
\dt

# Check data
SELECT COUNT(*) FROM Users;
```

### Test API Endpoints:
```bash
# Health check
curl http://localhost:8000/health

# Register user
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email_address": "test@example.com", ...}'
```

## Benefits of PostgreSQL

1. **Better Performance**: Especially for complex queries and concurrent writes
2. **Advanced Features**: 
   - JSONB for flexible data storage
   - Array types
   - Full-text search
   - Common Table Expressions (CTEs)
3. **Better ACID Compliance**: More robust transaction handling
4. **Open Source**: No licensing concerns
5. **Cloud Support**: Better support on AWS RDS, Google Cloud SQL, Azure Database

## Rollback Plan

If you need to rollback to MySQL:

1. Stop all services:
```bash
docker-compose down
```

2. Restore MySQL configuration:
```bash
git checkout docker-compose.yml
git checkout shared/database/connection.py
git checkout requirements.txt
```

3. Restart with MySQL:
```bash
docker-compose up --build
```

## Troubleshooting

### Connection Refused
- Ensure PostgreSQL is running: `docker ps`
- Check port 5432 is not in use: `lsof -i :5432`

### Authentication Failed
- Verify credentials in `.env` match docker-compose.yml
- Check PostgreSQL logs: `docker-compose logs postgres`

### Migration Issues
- Ensure all services are rebuilt: `docker-compose build --no-cache`
- Clear volumes if needed: `docker-compose down -v`

## Performance Tuning

For production, consider these PostgreSQL settings:

```sql
-- In postgresql.conf or ALTER SYSTEM
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET default_statistics_target = 100;
ALTER SYSTEM SET random_page_cost = 1.1;
```

## Support

For issues specific to the PostgreSQL migration, check:
- PostgreSQL logs: `docker-compose logs postgres`
- Application logs: `docker-compose logs [service-name]`
- Database status: `make shell-db`