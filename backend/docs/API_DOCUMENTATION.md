# SocialSync API Documentation

## Table of Contents
1. [Overview](#overview)
2. [Base URLs](#base-urls)
3. [Authentication](#authentication)
4. [API Endpoints](#api-endpoints)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [Testing](#testing)

---

## Overview

SocialSync Backend provides a RESTful API built with FastAPI microservices architecture. All responses are in JSON format.

### API Version
- **Version**: 1.0.0
- **Protocol**: HTTP/HTTPS
- **Format**: JSON

### Service Architecture
```
Client → API Gateway (8000) → Microservices → PostgreSQL
```

---

## Base URLs

### Development
- **API Gateway**: `http://localhost:8000`
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

### Direct Service Access (Development Only)
- **Auth Service**: `http://localhost:8001`
- **Patient Service**: `http://localhost:8002`
- **Practitioner Service**: `http://localhost:8003`
- **Session Service**: `http://localhost:8004`

### Production
- **API Gateway**: `https://api.yourdomain.com`
- **Swagger UI**: `https://api.yourdomain.com/docs`

---

## Authentication

### JWT Token Authentication

The API uses JWT (JSON Web Tokens) for authentication.

#### Token Types
1. **Access Token**: Short-lived (30 minutes)
2. **Refresh Token**: Long-lived (7 days)

#### Authentication Flow

```mermaid
sequenceDiagram
    Client->>API: POST /auth/register
    API-->>Client: 201 Created + Tokens
    Client->>API: GET /resource (Bearer token)
    API-->>Client: 200 OK + Data
    Client->>API: POST /auth/refresh (Refresh token)
    API-->>Client: 200 OK + New tokens
```

#### Required Headers
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

## API Endpoints

### 🔐 Authentication Service

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "first_name": "John",
  "middle_name": "Michael",
  "last_name": "Doe",
  "email_address": "john.doe@example.com",
  "password": "SecurePassword123!",
  "dob": "1990-01-01",
  "sex": "Male",
  "country": "USA",
  "street_address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zip_code": "10001"
}
```

**Response:** `201 Created`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 1800,
  "user": {
    "user_id": 1,
    "email_address": "john.doe@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

#### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 1800,
  "user": {
    "user_id": 1,
    "email_address": "john.doe@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

#### Refresh Token
```http
POST /auth/refresh
```

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 1800
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "user_id": 1,
  "email_address": "john.doe@example.com",
  "first_name": "John",
  "middle_name": "Michael",
  "last_name": "Doe",
  "dob": "1990-01-01",
  "sex": "Male",
  "country": "USA",
  "street_address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zip_code": "10001"
}
```

#### Change Password
```http
POST /auth/change-password
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "old_password": "OldPassword123!",
  "new_password": "NewPassword456!"
}
```

**Response:** `200 OK`
```json
{
  "message": "Password changed successfully"
}
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

---

### 👤 Patient Service

#### List Patients
```http
GET /patients?page=1&per_page=10&search=john
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 10, max: 100)
- `search` (string): Search term for name or email

**Response:** `200 OK`
```json
{
  "total": 25,
  "page": 1,
  "per_page": 10,
  "patients": [
    {
      "patient_id": 1,
      "user_id": 1,
      "enrollment_date": "2023-01-01",
      "user": {
        "user_id": 1,
        "first_name": "John",
        "last_name": "Doe",
        "email_address": "john.doe@example.com"
      }
    }
  ]
}
```

#### Get Patient
```http
GET /patients/{patient_id}
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "patient_id": 1,
  "user_id": 1,
  "enrollment_date": "2023-01-01",
  "user": {
    "user_id": 1,
    "first_name": "John",
    "middle_name": "Michael",
    "last_name": "Doe",
    "email_address": "john.doe@example.com",
    "dob": "1990-01-01",
    "sex": "Male",
    "country": "USA",
    "street_address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001"
  }
}
```

#### Create Patient
```http
POST /patients
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "user_id": 1,
  "enrollment_date": "2024-01-01"
}
```

**Response:** `201 Created`
```json
{
  "patient_id": 1,
  "user_id": 1,
  "enrollment_date": "2024-01-01"
}
```

#### Update Patient
```http
PUT /patients/{patient_id}
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "enrollment_date": "2024-02-01"
}
```

**Response:** `200 OK`
```json
{
  "patient_id": 1,
  "user_id": 1,
  "enrollment_date": "2024-02-01"
}
```

#### Delete Patient
```http
DELETE /patients/{patient_id}
Authorization: Bearer <access_token>
```

**Response:** `204 No Content`

#### Assign Practitioner to Patient
```http
POST /patients/{patient_id}/practitioners
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "patient_id": 1,
  "practitioner_id": 1
}
```

**Response:** `200 OK`
```json
{
  "patient_id": 1,
  "practitioner_id": 1
}
```

#### Get Patient's Practitioners
```http
GET /patients/{patient_id}/practitioners
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
[
  {
    "patient_id": 1,
    "practitioner_id": 1
  }
]
```

#### Remove Practitioner from Patient
```http
DELETE /patients/{patient_id}/practitioners/{practitioner_id}
Authorization: Bearer <access_token>
```

**Response:** `204 No Content`

---

### 👨‍⚕️ Practitioner Service

#### List Practitioners
```http
GET /practitioners?page=1&per_page=10&search=smith
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 10, max: 100)
- `search` (string): Search term

**Response:** `200 OK`
```json
{
  "total": 10,
  "page": 1,
  "per_page": 10,
  "practitioners": [
    {
      "practitioner_id": 1,
      "user_id": 2,
      "user": {
        "user_id": 2,
        "first_name": "Jane",
        "last_name": "Smith",
        "email_address": "jane.smith@example.com"
      }
    }
  ]
}
```

#### Get Practitioner
```http
GET /practitioners/{practitioner_id}
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "practitioner_id": 1,
  "user_id": 2,
  "user": {
    "user_id": 2,
    "first_name": "Jane",
    "last_name": "Smith",
    "email_address": "jane.smith@example.com"
  }
}
```

#### Create Practitioner
```http
POST /practitioners
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "user_id": 2
}
```

**Response:** `201 Created`
```json
{
  "practitioner_id": 1,
  "user_id": 2
}
```

#### Get Practitioner's Patients
```http
GET /practitioners/{practitioner_id}/patients?page=1&per_page=10
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "total": 15,
  "page": 1,
  "per_page": 10,
  "patients": [
    {
      "patient_id": 1,
      "user_id": 1,
      "enrollment_date": "2023-01-01",
      "user": {
        "user_id": 1,
        "first_name": "John",
        "last_name": "Doe"
      }
    }
  ]
}
```

#### Delete Practitioner
```http
DELETE /practitioners/{practitioner_id}
Authorization: Bearer <access_token>
```

**Response:** `204 No Content`

---

### 📅 Session Service

#### List Sessions
```http
GET /sessions?patient_id=1&practitioner_id=1&start_date=2024-01-01&end_date=2024-12-31&page=1&per_page=10
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `patient_id` (int): Filter by patient
- `practitioner_id` (int): Filter by practitioner
- `start_date` (date): Filter sessions from this date
- `end_date` (date): Filter sessions until this date
- `page` (int): Page number (default: 1)
- `per_page` (int): Items per page (default: 10, max: 100)

**Response:** `200 OK`
```json
{
  "total": 50,
  "page": 1,
  "per_page": 10,
  "sessions": [
    {
      "session_id": 1,
      "patient_id": 1,
      "practitioner_id": 1,
      "session_date": "2024-01-15",
      "session_start_time": "09:00:00",
      "session_end_time": "10:00:00",
      "patient": {
        "patient_id": 1,
        "user_id": 1,
        "enrollment_date": "2023-01-01"
      },
      "practitioner": {
        "practitioner_id": 1,
        "user_id": 2
      }
    }
  ]
}
```

#### Get Session
```http
GET /sessions/{session_id}
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "session_id": 1,
  "patient_id": 1,
  "practitioner_id": 1,
  "session_date": "2024-01-15",
  "session_start_time": "09:00:00",
  "session_end_time": "10:00:00",
  "patient": {
    "patient_id": 1,
    "user_id": 1,
    "enrollment_date": "2023-01-01"
  },
  "practitioner": {
    "practitioner_id": 1,
    "user_id": 2
  }
}
```

#### Create Session
```http
POST /sessions
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "patient_id": 1,
  "practitioner_id": 1,
  "session_date": "2024-02-01",
  "session_start_time": "14:00:00",
  "session_end_time": "15:00:00"
}
```

**Response:** `201 Created`
```json
{
  "session_id": 2,
  "patient_id": 1,
  "practitioner_id": 1,
  "session_date": "2024-02-01",
  "session_start_time": "14:00:00",
  "session_end_time": "15:00:00"
}
```

#### Update Session
```http
PUT /sessions/{session_id}
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "session_date": "2024-02-02",
  "session_start_time": "15:00:00",
  "session_end_time": "16:00:00"
}
```

**Response:** `200 OK`
```json
{
  "session_id": 1,
  "patient_id": 1,
  "practitioner_id": 1,
  "session_date": "2024-02-02",
  "session_start_time": "15:00:00",
  "session_end_time": "16:00:00"
}
```

#### Delete Session
```http
DELETE /sessions/{session_id}
Authorization: Bearer <access_token>
```

**Response:** `204 No Content`

#### Check Availability
```http
POST /sessions/check-availability
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "practitioner_id": 1,
  "session_date": "2024-02-01",
  "start_time": "14:00:00",
  "end_time": "15:00:00"
}
```

**Response:** `200 OK`
```json
{
  "available": true,
  "conflicting_sessions": []
}
```

Or if conflicts exist:
```json
{
  "available": false,
  "conflicting_sessions": [
    {
      "session_id": 5,
      "patient_id": 3,
      "practitioner_id": 1,
      "session_date": "2024-02-01",
      "session_start_time": "14:30:00",
      "session_end_time": "15:30:00"
    }
  ]
}
```

---

### 🏥 Health & Monitoring

#### Gateway Health Check
```http
GET /health
```

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "service": "gateway",
  "services": {
    "auth": true,
    "patient": true,
    "practitioner": true,
    "session": true
  }
}
```

#### Service Health Check
```http
GET /{service}/health
```

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "service": "auth"
}
```

---

## Error Handling

### Error Response Format

All errors follow a consistent format:

```json
{
  "detail": "Error message",
  "status_code": 400,
  "headers": {}
}
```

### Common Error Codes

| Status Code | Description | Example |
|------------|-------------|---------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Invalid or expired token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., duplicate email) |
| 422 | Unprocessable Entity | Validation error |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Validation Errors

```json
{
  "detail": [
    {
      "loc": ["body", "email_address"],
      "msg": "invalid email address",
      "type": "value_error.email"
    }
  ]
}
```

---

## Rate Limiting

### Default Limits
- **Anonymous**: 100 requests per hour
- **Authenticated**: 1000 requests per hour
- **Premium**: 10000 requests per hour

### Rate Limit Headers
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

### Rate Limit Exceeded Response
```json
{
  "detail": "Rate limit exceeded",
  "retry_after": 3600
}
```

---

## Testing

### Using cURL

#### 1. Register a new user
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email_address": "test@example.com",
    "password": "TestPass123!",
    "dob": "1990-01-01",
    "sex": "Male",
    "country": "USA",
    "street_address": "123 Test St",
    "city": "Test City",
    "state": "TS",
    "zip_code": "12345"
  }'
```

#### 2. Login
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

#### 3. Use authenticated endpoint
```bash
TOKEN="your_access_token_here"

curl -X GET http://localhost:8000/patients \
  -H "Authorization: Bearer $TOKEN"
```

### Using Postman

1. Import the Postman collection from `postman_collection.json`
2. Set environment variables:
   - `base_url`: http://localhost:8000
   - `access_token`: (will be set automatically after login)
3. Run the collection

### Using Python

```python
import requests

# Base URL
BASE_URL = "http://localhost:8000"

# Register
register_data = {
    "first_name": "Test",
    "last_name": "User",
    "email_address": "test@example.com",
    "password": "TestPass123!",
    "dob": "1990-01-01",
    "sex": "Male",
    "country": "USA",
    "street_address": "123 Test St",
    "city": "Test City",
    "state": "TS",
    "zip_code": "12345"
}

response = requests.post(f"{BASE_URL}/auth/register", json=register_data)
tokens = response.json()
access_token = tokens["access_token"]

# Use authenticated endpoint
headers = {"Authorization": f"Bearer {access_token}"}
response = requests.get(f"{BASE_URL}/patients", headers=headers)
patients = response.json()
print(patients)
```

---

## WebSocket Support (Future)

### Connection
```javascript
const ws = new WebSocket('ws://localhost:8000/ws');
ws.onopen = () => {
  ws.send(JSON.stringify({
    type: 'auth',
    token: 'your_access_token'
  }));
};
```

### Real-time Updates
```javascript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Update:', data);
};
```

---

## SDK Examples

### JavaScript/TypeScript
```typescript
import { SocialSyncAPI } from '@socialsync/api-client';

const api = new SocialSyncAPI({
  baseURL: 'http://localhost:8000',
  timeout: 5000
});

// Login
const { tokens, user } = await api.auth.login({
  email: 'test@example.com',
  password: 'TestPass123!'
});

// Set token
api.setAuthToken(tokens.access_token);

// Get patients
const patients = await api.patients.list({
  page: 1,
  perPage: 10
});
```

### Python SDK
```python
from socialsync import SocialSyncClient

client = SocialSyncClient(
    base_url="http://localhost:8000"
)

# Login
tokens = client.auth.login(
    email="test@example.com",
    password="TestPass123!"
)

# Set token
client.set_auth_token(tokens.access_token)

# Get patients
patients = client.patients.list(page=1, per_page=10)
```

---

## API Versioning

### Version in URL (Future)
```
http://api.example.com/v1/patients
http://api.example.com/v2/patients
```

### Version in Header (Current)
```http
Accept: application/vnd.socialsync.v1+json
```

---

## Changelog

### Version 1.0.0 (2024-01-01)
- Initial release
- Authentication service
- Patient management
- Practitioner management
- Session scheduling
- PostgreSQL support

