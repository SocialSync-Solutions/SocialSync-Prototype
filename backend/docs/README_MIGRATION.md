# SocialSync Backend - FastAPI Microservices Migration

## Overview

This is the migrated version of the SocialSync backend, transformed from a monolithic Flask application to a microservices architecture using FastAPI with Pydantic for data validation.

## Architecture

### Microservices

1. **Auth Service (Port 8001)**
   - User registration and authentication
   - JWT token generation and validation
   - Password management

2. **Patient Service (Port 8002)**
   - Patient CRUD operations
   - Patient-Practitioner relationship management
   - Enrollment tracking

3. **Practitioner Service (Port 8003)**
   - Practitioner CRUD operations
   - Practitioner profile management
   - Patient assignment queries

4. **Session Service (Port 8004)**
   - Session scheduling and management
   - Availability checking
   - Session history tracking

5. **API Gateway (Port 8000)**
   - Request routing to appropriate services
   - CORS handling
   - Service health monitoring

### Technology Stack

- **Framework**: FastAPI with async support
- **ORM**: SQLAlchemy 2.0 with async sessions
- **Database**: MySQL (unchanged from original)
- **Validation**: Pydantic v2
- **Authentication**: JWT with python-jose
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Docker and Docker Compose
- Python 3.11+ (for local development)
- MySQL 8.0+ (if running without Docker)

## Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=socialsync
MYSQL_PASSWORD=your_password
MYSQL_DATABASE_NAME=SocialSyncDB
MYSQL_ROOT_PASSWORD=root_password

# JWT
JWT_SECRET_KEY=your-secret-key-change-in-production
JWT_REFRESH_SECRET_KEY=your-refresh-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Debug
DATABASE_ECHO=false

# Service URLs (for gateway)
AUTH_SERVICE_URL=http://auth-service:8001
PATIENT_SERVICE_URL=http://patient-service:8002
PRACTITIONER_SERVICE_URL=http://practitioner-service:8003
SESSION_SERVICE_URL=http://session-service:8004
```

## Quick Start with Docker

1. **Start all services:**
   ```bash
   cd backend
   docker-compose up --build
   ```

2. **Stop services:**
   ```bash
   docker-compose down
   ```

3. **Stop and remove volumes (clean start):**
   ```bash
   docker-compose down -v
   ```

## Local Development

For local development without Docker:

1. **Install dependencies:**
   ```bash
   cd backend
   pip install -r services/auth/requirements.txt
   pip install aiomysql  # For async MySQL support
   ```

2. **Start MySQL:**
   ```bash
   # Make sure MySQL is running and database is created
   mysql -u root -p < database/Socialsyncdb.sql
   ```

3. **Start individual services:**
   ```bash
   # Terminal 1 - Auth Service
   cd services/auth
   python main.py

   # Terminal 2 - Patient Service
   cd services/patient
   python main.py

   # Terminal 3 - Practitioner Service
   cd services/practitioner
   python main.py

   # Terminal 4 - Session Service
   cd services/session
   python main.py

   # Terminal 5 - API Gateway
   cd services/gateway
   python main.py
   ```

## API Documentation

Each service provides automatic API documentation via Swagger UI:

- Gateway: http://localhost:8000/docs
- Auth Service: http://localhost:8001/docs
- Patient Service: http://localhost:8002/docs
- Practitioner Service: http://localhost:8003/docs
- Session Service: http://localhost:8004/docs

## Key API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get tokens
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Get current user info

### Patients
- `GET /patients` - List all patients (requires auth)
- `GET /patients/{id}` - Get specific patient
- `POST /patients` - Create new patient
- `PUT /patients/{id}` - Update patient
- `DELETE /patients/{id}` - Delete patient

### Practitioners
- `GET /practitioners` - List all practitioners
- `GET /practitioners/{id}` - Get specific practitioner
- `POST /practitioners` - Create new practitioner
- `GET /practitioners/{id}/patients` - Get practitioner's patients

### Sessions
- `GET /sessions` - List sessions with filters
- `POST /sessions` - Create new session
- `PUT /sessions/{id}` - Update session
- `DELETE /sessions/{id}` - Delete session
- `POST /sessions/check-availability` - Check time slot availability

## Testing

### Using curl

1. **Register a user:**
   ```bash
   curl -X POST http://localhost:8000/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "first_name": "John",
       "last_name": "Doe",
       "email_address": "john@example.com",
       "password": "password123",
       "dob": "1990-01-01",
       "sex": "Male",
       "country": "USA",
       "street_address": "123 Main St",
       "city": "New York",
       "state": "NY",
       "zip_code": "10001"
     }'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:8000/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "john@example.com",
       "password": "password123"
     }'
   ```

3. **Use token for authenticated requests:**
   ```bash
   curl -X GET http://localhost:8000/patients \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
   ```

## Migration Notes

### Key Changes from Flask to FastAPI

1. **Async/Await**: All database operations are now asynchronous for better performance
2. **Type Safety**: Pydantic models provide runtime validation and serialization
3. **Automatic Documentation**: OpenAPI/Swagger docs generated automatically
4. **Microservices**: Separated concerns into independent services
5. **Modern ORM**: SQLAlchemy 2.0 with type hints and async support

### Database Schema

The database schema remains unchanged to ensure compatibility:
- Users
- ASD_Patients
- ASD_Practitioners
- patient_practitioner (many-to-many)
- Sessions

### Backward Compatibility

The API endpoints maintain similar structure to the original Flask app, with improvements:
- Better error messages
- Consistent response formats
- Proper HTTP status codes
- Request/response validation

## Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   # Find and kill process using port
   lsof -i :8000
   kill -9 <PID>
   ```

2. **Database connection issues:**
   - Check MySQL is running
   - Verify credentials in .env
   - Ensure database exists

3. **Docker build issues:**
   ```bash
   # Clean rebuild
   docker-compose down -v
   docker-compose build --no-cache
   docker-compose up
   ```

## Production Considerations

1. **Security:**
   - Change all default passwords and secret keys
   - Use environment-specific .env files
   - Enable HTTPS/TLS
   - Implement rate limiting

2. **Scaling:**
   - Use Kubernetes for orchestration
   - Implement service mesh (Istio/Linkerd)
   - Add message queuing (RabbitMQ/Kafka)
   - Use Redis for caching

3. **Monitoring:**
   - Add Prometheus metrics
   - Implement distributed tracing (Jaeger)
   - Centralized logging (ELK stack)

4. **Database:**
   - Use connection pooling
   - Implement read replicas
   - Add database migrations (Alembic)
