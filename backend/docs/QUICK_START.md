# 🚀 SocialSync Backend - Quick Start Reference

## ⚡ Start Everything in 30 Seconds

```bash
cd backend
./start.sh
```

That's it! Services will be available at `http://localhost:8000`

---

## 📍 All Service URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **API Gateway** | http://localhost:8000 | Main entry point |
| **API Docs** | http://localhost:8000/docs | Interactive API documentation |
| **Auth Service** | http://localhost:8001 | Authentication |
| **Patient Service** | http://localhost:8002 | Patient management |
| **Practitioner Service** | http://localhost:8003 | Practitioner management |
| **Session Service** | http://localhost:8004 | Session scheduling |
| **PostgreSQL** | localhost:5432 | Database |

---

## 🔑 Default Credentials

### Database Access
```yaml
Host: localhost
Port: 5432
Database: socialsyncdb
Username: socialsync
Password: password
```

### Test Users (from seed data)
```yaml
Patient:
  Email: john.doe@example.com
  Password: securepassword

Practitioner:
  Email: jane.smith@example.com
  Password: securepassword123
```

---

## 🎯 Essential Commands

### Docker Management
```bash
# Start services
./start.sh
# OR
make up

# Stop services
make down

# View logs
make logs

# Clean everything (including data)
make clean

# Restart services
make restart
```

### Database Access
```bash
# Connect to database
make shell-db

# Run migrations
make migrate

# Direct psql access
psql -h localhost -U socialsync -d socialsyncdb
# Password: password
```

### Service Logs
```bash
# All logs
make logs

# Specific service
make logs-auth
make logs-patient
make logs-practitioner
make logs-session
make logs-gateway
```

---

## 🧪 Quick API Test

### 1. Register User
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

### 2. Login
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

### 3. Use Token
```bash
TOKEN="<your_access_token>"

curl -X GET http://localhost:8000/patients \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Run Full Test Suite
```bash
./test_api.sh
```

---

## 🔐 JWT Tokens

### Token Structure
- **Access Token**: Valid for 30 minutes
- **Refresh Token**: Valid for 7 days
- **Algorithm**: HS256

### Quick Token Test
```python
# Decode token (for debugging)
import jwt
token = "your_token_here"
decoded = jwt.decode(token, options={"verify_signature": False})
print(decoded)
```

---

## 📊 Health Checks

```bash
# Check all services
curl http://localhost:8000/health | jq

# Individual service health
curl http://localhost:8001/health  # Auth
curl http://localhost:8002/health  # Patient
curl http://localhost:8003/health  # Practitioner
curl http://localhost:8004/health  # Session
```

---

## 🛠️ Environment Variables

Create `.env` file:
```bash
cp .env.example .env
```

### Critical Variables
```bash
POSTGRES_USER=socialsync
POSTGRES_PASSWORD=password
POSTGRES_DATABASE=socialsyncdb
JWT_SECRET_KEY=your-secret-key-change-in-production
```

---

## 🐛 Troubleshooting

### Services Not Starting
```bash
# Check if ports are in use
lsof -i :8000
lsof -i :5432

# Check Docker
docker ps
docker-compose ps

# View detailed logs
docker-compose logs -f
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
psql -h localhost -U socialsync -d socialsyncdb

# Check PostgreSQL logs
docker logs socialsync-postgres
```

### Token Issues
```bash
# Verify token in headers
curl -v -H "Authorization: Bearer $TOKEN" http://localhost:8000/auth/me
```

### Reset Everything
```bash
# Stop and remove everything
docker-compose down -v

# Start fresh
./start.sh
```

---

## 📱 Frontend Integration

### CORS Configuration
Already configured for:
- http://localhost:5173 (Vite)
- http://localhost:3000 (React)
- http://localhost:8080 (Vue)

### Example Frontend Code
```javascript
// Login
const response = await fetch('http://localhost:8000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
const token = data.access_token;

// Use token
const patients = await fetch('http://localhost:8000/patients', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## 📈 Performance Tips

### Check Response Times
```bash
# Single request
time curl -s http://localhost:8000/health > /dev/null

# Load test (requires ab)
ab -n 100 -c 10 http://localhost:8000/health
```

### Monitor Resources
```bash
# Docker stats
docker stats

# Database connections
psql -U socialsync -d socialsyncdb -c "SELECT count(*) FROM pg_stat_activity;"
```

---

## 🔥 Common Tasks

### Add New User
```sql
-- Connect to DB
make shell-db

-- Insert user
INSERT INTO Users (First_Name, Last_Name, Email_Address, Password, Dob, Sex, Country, Street_Address, City, State, Zip_Code)
VALUES ('New', 'User', 'newuser@example.com', 'hashed_password', '1990-01-01', 'Male', 'USA', '123 St', 'City', 'ST', '12345');
```

### Clear All Data
```bash
make clean
make up
```

### Export API Docs
```bash
# Get OpenAPI schema
curl http://localhost:8000/openapi.json > openapi.json
```

---

## 💡 Pro Tips

1. **Use Makefile shortcuts** - Much faster than typing docker commands
2. **Check health endpoint first** - Ensures all services are up
3. **Keep logs open** - `make logs` in separate terminal
4. **Use API docs** - http://localhost:8000/docs for testing
5. **Save tokens** - Export as env variables for quick testing

---

## 📞 Quick Support

### Documentation
- **Full API Docs**: See `API_DOCUMENTATION.md`
- **Secrets Guide**: See `SECRETS_AND_CONFIG.md`
- **Development**: See `DEVELOPER_GUIDE.md`

### Issues?
1. Check logs: `make logs`
2. Restart: `make restart`
3. Clean start: `make clean && make up`
4. Check this guide!

---

## 🎉 You're Ready!

```bash
# Services running?
curl http://localhost:8000/health

# Run tests
./test_api.sh

# Open API docs
open http://localhost:8000/docs
```

**Happy coding! 🚀**