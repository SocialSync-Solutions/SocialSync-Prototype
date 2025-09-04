# Service URLs & Credentials

## 🌐 URLs
- **API Gateway**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Database**: localhost:5432

## 🔑 Credentials
```
Database: socialsync / password
Test Patient: john.doe@example.com / securepassword  
Test Practitioner: jane.smith@example.com / securepassword123
```

## ⚡ Commands
```bash
./start.sh                    # Start everything
./scripts/check_services.sh   # Check health
./scripts/test_api.sh        # Run tests
make logs                    # View logs
make down                    # Stop services
```

## 📚 Full Documentation
See `docs/` folder for complete documentation.