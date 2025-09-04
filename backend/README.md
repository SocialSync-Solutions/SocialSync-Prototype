# SocialSync Backend - FastAPI Microservices

A modern, scalable backend built with FastAPI microservices architecture for the SocialSync application.

## 🚀 Quick Start

```bash
# Start all services
./start.sh

# The API will be available at:
http://localhost:8000
```

## 📁 Project Structure

```
backend/
├── README.md           # This file
├── start.sh            # Quick start script
├── docker-compose.yml  # Docker orchestration
├── Makefile           # Common commands
├── requirements.txt   # Python dependencies
├── .env.example      # Environment template
├── docs/             # Documentation
│   ├── API_DOCUMENTATION.md     # Complete API reference
│   ├── SECRETS_AND_CONFIG.md    # Configuration guide
│   ├── QUICK_START.md           # Quick reference
│   └── MIGRATION_TO_POSTGRES.md # Database migration guide
├── scripts/          # Utility scripts
│   └── test_api.sh   # API testing suite
├── services/         # Microservices
│   ├── gateway/      # API Gateway
│   ├── auth/         # Authentication
│   ├── patient/      # Patient management
│   ├── practitioner/ # Practitioner management
│   └── session/      # Session scheduling
├── shared/           # Shared components
│   ├── database/     # Database models
│   ├── schemas/      # Pydantic schemas
│   └── utils/        # Utilities
└── database/         # Database schemas
    └── socialsync_postgres.sql
```

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Frontend  │────▶│ API Gateway │────▶│ Microservices│
│  (Electron) │     │  Port 8000  │     │   (8001-4)   │
└─────────────┘     └─────────────┘     └──────────────┘
                           │                     │
                           └─────────────────────┘
                                       │
                                 ┌──────────┐
                                 │PostgreSQL│
                                 │  (5432)  │
                                 └──────────┘
```

## 📦 Services

| Service | Port | Description |
|---------|------|-------------|
| API Gateway | 8000 | Main entry point, routes requests |
| Auth | 8001 | User authentication & JWT tokens |
| Patient | 8002 | Patient management |
| Practitioner | 8003 | Practitioner management |
| Session | 8004 | Session scheduling |
| PostgreSQL | 5432 | Database |

## 🛠️ Common Commands

```bash
# Start services
./start.sh

# Stop services
make down

# View logs
make logs

# Run tests
./scripts/test_api.sh

# Connect to database
make shell-db

# Clean everything
make clean
```

## 📚 Documentation

All documentation is in the `docs/` folder:

- **[API Documentation](docs/API_DOCUMENTATION.md)** - Complete API reference
- **[Secrets & Config](docs/SECRETS_AND_CONFIG.md)** - Configuration and credentials
- **[Quick Start](docs/QUICK_START.md)** - Quick reference guide
- **[Migration Guide](docs/MIGRATION_TO_POSTGRES.md)** - PostgreSQL migration

## 🧪 Testing

Run the comprehensive test suite:

```bash
./scripts/test_api.sh
```

Or test manually using the interactive API docs:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔑 Default Credentials

**Database:**
- Host: localhost
- Port: 5432
- Database: socialsyncdb
- Username: socialsync
- Password: password

**Test Users:**
- Patient: john.doe@example.com / securepassword
- Practitioner: jane.smith@example.com / securepassword123

## 🔐 Environment Setup

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration (see [docs/SECRETS_AND_CONFIG.md](docs/SECRETS_AND_CONFIG.md))

## 🚢 Deployment

### Development
```bash
./start.sh
```

### Production
See [docs/SECRETS_AND_CONFIG.md](docs/SECRETS_AND_CONFIG.md) for production configuration.

## 🐛 Troubleshooting

### Services not starting?
```bash
# Check logs
make logs

# Restart services
make restart

# Clean start
make clean
make up
```

### Port conflicts?
```bash
# Check what's using the port
lsof -i :8000

# Kill the process
kill -9 <PID>
```

### Database issues?
```bash
# Check PostgreSQL logs
docker logs socialsync-postgres

# Connect directly
psql -h localhost -U socialsync -d socialsyncdb
```

## 📈 Health Monitoring

Check service health:
```bash
curl http://localhost:8000/health | jq
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is part of the SocialSync application.

## 🆘 Support

For detailed information, see the documentation in the `docs/` folder.

---

**Quick Links:**
- [API Docs](http://localhost:8000/docs)
- [Full Documentation](docs/)
- [Test Script](scripts/test_api.sh)